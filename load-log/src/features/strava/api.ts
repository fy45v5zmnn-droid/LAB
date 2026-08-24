import type { Activity, StravaTokens } from "../../lib/storage";
import { loadStravaTokens, saveStravaTokens } from "../../lib/storage";

/* ============================================================
   Strava REST integration.

   Strava's OAuth does not support PKCE: exchanging the callback
   code for a token requires the app's client_secret, which must
   never ship in a browser bundle. So the exchange is delegated to
   a tiny serverless function (see api/strava/token.ts) that holds
   the secret. Everything after that — reading activities — is a
   plain Bearer call the browser can make directly.

   With no function deployed, the app still works: paste a token
   from Strava's own "My API Application" page and it goes straight
   into the read calls.
   ============================================================ */

const AUTHORIZE_URL = "https://www.strava.com/oauth/authorize";
const API_BASE = "https://www.strava.com/api/v3";

export interface StravaConfig {
  clientId: string;
  /** Endpoint that performs the code→token exchange server-side. */
  tokenEndpoint: string;
  redirectUri: string;
}

export function readConfig(): StravaConfig {
  const env = import.meta.env;
  return {
    clientId: (env.VITE_STRAVA_CLIENT_ID as string | undefined) ?? "",
    tokenEndpoint: (env.VITE_STRAVA_TOKEN_ENDPOINT as string | undefined) ?? "/api/strava/token",
    // Strava requires the callback host to match the app's configured
    // domain; the path is ours to choose.
    redirectUri: `${window.location.origin}${window.location.pathname}`,
  };
}

export function isConfigured(cfg: StravaConfig): boolean {
  return cfg.clientId.trim().length > 0;
}

export function buildAuthorizeUrl(cfg: StravaConfig): string {
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: cfg.redirectUri,
    response_type: "code",
    approval_prompt: "auto",
    scope: "activity:read_all",
  });
  return `${AUTHORIZE_URL}?${params.toString()}`;
}

export class StravaError extends Error {
  // Declared explicitly rather than as a constructor parameter property:
  // the project builds with `erasableSyntaxOnly`.
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "StravaError";
    this.status = status;
  }
}

interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  athlete?: { firstname?: string; lastname?: string };
}

async function postToken(cfg: StravaConfig, body: Record<string, string>): Promise<StravaTokens> {
  let res: Response;
  try {
    res = await fetch(cfg.tokenEndpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new StravaError(
      "Impossible de joindre l'échangeur de jeton. Sur un hébergement purement statique, colle un jeton d'accès à la place.",
    );
  }

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new StravaError(
      `L'échange de jeton a échoué (${res.status}). ${detail.slice(0, 160)}`.trim(),
      res.status,
    );
  }

  const json = (await res.json()) as TokenResponse;
  if (!json.access_token) throw new StravaError("Réponse sans access_token.");

  const name = [json.athlete?.firstname, json.athlete?.lastname].filter(Boolean).join(" ");
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token,
    expiresAt: json.expires_at,
    athleteName: name || undefined,
  };
}

export async function exchangeCode(cfg: StravaConfig, code: string): Promise<StravaTokens> {
  const tokens = await postToken(cfg, { grant_type: "authorization_code", code });
  saveStravaTokens(tokens);
  return tokens;
}

export async function refresh(cfg: StravaConfig, refreshToken: string): Promise<StravaTokens> {
  const tokens = await postToken(cfg, { grant_type: "refresh_token", refresh_token: refreshToken });
  saveStravaTokens(tokens);
  return tokens;
}

/** Refreshes when the stored token is within a minute of expiry. */
async function validToken(cfg: StravaConfig): Promise<string> {
  const stored = loadStravaTokens();
  if (!stored) throw new StravaError("Pas de connexion Strava.");

  const expiring = typeof stored.expiresAt === "number" && stored.expiresAt * 1000 - Date.now() < 60_000;
  if (expiring && stored.refreshToken) {
    const next = await refresh(cfg, stored.refreshToken);
    return next.accessToken;
  }
  return stored.accessToken;
}

interface RawActivity {
  id: number;
  name: string;
  sport_type?: string;
  type?: string;
  start_date_local: string;
  distance: number;
  moving_time: number;
  total_elevation_gain: number;
  average_heartrate?: number;
  suffer_score?: number;
}

function normalise(a: RawActivity): Activity {
  return {
    id: a.id,
    name: a.name,
    type: a.sport_type ?? a.type ?? "Workout",
    startDate: a.start_date_local,
    distanceKm: Math.round((a.distance / 1000) * 10) / 10,
    movingSeconds: a.moving_time,
    elevationM: Math.round(a.total_elevation_gain),
    averageHr: a.average_heartrate ? Math.round(a.average_heartrate) : undefined,
    sufferScore: a.suffer_score,
  };
}

export async function fetchActivities(cfg: StravaConfig, perPage = 30): Promise<Activity[]> {
  const token = await validToken(cfg);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}/athlete/activities?per_page=${perPage}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    throw new StravaError("Strava est injoignable depuis ce navigateur (réseau ou CORS).");
  }

  if (res.status === 401) throw new StravaError("Jeton Strava refusé ou expiré. Reconnecte-toi.", 401);
  if (res.status === 429) throw new StravaError("Limite de requêtes Strava atteinte. Réessaie plus tard.", 429);
  if (!res.ok) throw new StravaError(`Strava a répondu ${res.status}.`, res.status);

  const json = (await res.json()) as RawActivity[];
  return json.map(normalise);
}

/** Reads and clears the `?code=` Strava appends to the callback URL. */
export function consumeCallbackCode(): string | null {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  const error = params.get("error");
  if (!code && !error) return null;

  params.delete("code");
  params.delete("error");
  params.delete("scope");
  params.delete("state");
  const qs = params.toString();
  window.history.replaceState({}, "", window.location.pathname + (qs ? `?${qs}` : ""));

  if (error) throw new StravaError(`Strava a refusé l'autorisation (${error}).`);
  return code;
}

/** Maps a Strava sport type onto the plan's own sport vocabulary. */
export function sportOf(type: string): "run" | "bike" | "strength" | "rest" {
  const t = type.toLowerCase();
  if (t.includes("run")) return "run";
  if (t.includes("ride") || t.includes("cycl") || t.includes("bike")) return "bike";
  if (t.includes("weight") || t.includes("workout") || t.includes("crossfit")) return "strength";
  return "rest";
}
