import { store } from "./storage";
import { paceFrom } from "./metrics";

/* ============================================================
   Strava client (browser side).

   The secret lives only on the server: this module sends the
   authorization code (or refresh token) to /api/strava/token and
   receives back short-lived access tokens. Activity reads then go
   straight from the browser to Strava's API with the access token.
   ============================================================ */

const AUTHORIZE_URL = "https://www.strava.com/oauth/authorize";
const API_BASE = "https://www.strava.com/api/v3";
const TOKEN_KEY = "strava-token";
const SCOPE = "read,activity:read_all";

export function getStoredToken() {
  return store.get(TOKEN_KEY, null);
}

export function clearToken() {
  store.remove(TOKEN_KEY);
}

export function isConnected() {
  return Boolean(getStoredToken()?.refreshToken);
}

/** Asks the server whether Strava credentials are present. */
export async function fetchConfig() {
  try {
    const res = await fetch("/api/strava/config");
    if (!res.ok) return { configured: false, clientId: null };
    return await res.json();
  } catch {
    return { configured: false, clientId: null };
  }
}

export function beginAuth(clientId) {
  const redirectUri = `${window.location.origin}${window.location.pathname}`;
  // `state` guards against a stray callback being processed as ours.
  const state = Math.random().toString(36).slice(2);
  sessionStorage.setItem("strava-oauth-state", state);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    approval_prompt: "auto",
    scope: SCOPE,
    state,
  });
  window.location.href = `${AUTHORIZE_URL}?${params.toString()}`;
}

/**
 * Handles the ?code=... redirect back from Strava. Returns the athlete on
 * success, null when there's no callback to process.
 */
export async function completeAuthFromUrl() {
  const url = new URL(window.location.href);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    cleanUrl();
    throw new Error(
      error === "access_denied"
        ? "Strava authorization was declined."
        : `Strava returned: ${error}`,
    );
  }
  if (!code) return null;

  const expected = sessionStorage.getItem("strava-oauth-state");
  sessionStorage.removeItem("strava-oauth-state");
  if (expected && state !== expected) {
    cleanUrl();
    throw new Error("Authorization state mismatch — please try connecting again.");
  }

  const res = await fetch("/api/strava/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  const data = await res.json();
  cleanUrl();

  if (!res.ok) throw new Error(data?.message || "Could not complete Strava sign-in.");

  store.set(TOKEN_KEY, {
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    expiresAt: data.expiresAt,
    athlete: data.athlete,
  });
  return data.athlete || null;
}

function cleanUrl() {
  const clean = window.location.origin + window.location.pathname;
  window.history.replaceState({}, document.title, clean);
}

/** Returns a valid access token, refreshing through the server when stale. */
async function getAccessToken() {
  const token = getStoredToken();
  if (!token) throw new Error("Not connected to Strava.");

  const nowSec = Math.floor(Date.now() / 1000);
  if (token.accessToken && token.expiresAt && token.expiresAt - 60 > nowSec) {
    return token.accessToken;
  }

  const res = await fetch("/api/strava/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: token.refreshToken }),
  });
  const data = await res.json();
  if (!res.ok) {
    clearToken();
    throw new Error(data?.message || "Strava session expired — reconnect to continue.");
  }

  const next = {
    ...token,
    accessToken: data.accessToken,
    refreshToken: data.refreshToken || token.refreshToken,
    expiresAt: data.expiresAt,
  };
  store.set(TOKEN_KEY, next);
  return next.accessToken;
}

function toLocalISO(dateString) {
  const d = new Date(dateString);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** Maps a Strava activity onto this app's activity shape. */
export function mapActivity(a) {
  const distanceKm = (a.distance || 0) / 1000;
  const durationMin = (a.moving_time || a.elapsed_time || 0) / 60;
  return {
    stravaId: a.id,
    date: toLocalISO(a.start_date_local || a.start_date),
    type: a.sport_type || a.type || "Workout",
    name: a.name,
    distanceKm: Number(distanceKm.toFixed(2)),
    durationMin: Math.round(durationMin),
    elevationM: Math.round(a.total_elevation_gain || 0),
    avgHr: a.average_heartrate ? Math.round(a.average_heartrate) : undefined,
    paceSecPerKm: distanceKm > 0 ? Math.round(paceFrom(distanceKm, durationMin)) : undefined,
    source: "strava",
  };
}

/** Fetches recent activities (default: the last 60 days, up to 100). */
export async function fetchRecentActivities({ days = 60, perPage = 100 } = {}) {
  const accessToken = await getAccessToken();
  const after = Math.floor((Date.now() - days * 86400000) / 1000);

  const res = await fetch(
    `${API_BASE}/athlete/activities?after=${after}&per_page=${perPage}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );

  if (res.status === 401) {
    clearToken();
    throw new Error("Strava authorization expired — please reconnect.");
  }
  if (res.status === 429) {
    throw new Error("Strava rate limit reached. Try again in a few minutes.");
  }
  if (!res.ok) throw new Error(`Strava request failed (${res.status}).`);

  const list = await res.json();
  return Array.isArray(list) ? list.map(mapActivity) : [];
}
