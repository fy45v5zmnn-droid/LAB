/**
 * Strava token exchange.
 *
 * Strava's OAuth requires `client_secret` to turn a callback code into an
 * access token, and to refresh one. That secret must never reach the
 * browser, so this function is the only place it is used. Deploy it
 * alongside the static build — the path `/api/strava/token` is picked up
 * automatically by Vercel; on Netlify, point a redirect at it or move it
 * to `netlify/functions/`.
 *
 * Required environment variables:
 *   STRAVA_CLIENT_ID
 *   STRAVA_CLIENT_SECRET
 *
 * The client never sees either one; it POSTs `{ grant_type, code }` or
 * `{ grant_type, refresh_token }` and gets Strava's token payload back.
 */

const TOKEN_URL = "https://www.strava.com/oauth/token";

interface ExchangeBody {
  grant_type?: string;
  code?: string;
  refresh_token?: string;
}

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }

  const clientId = process.env.STRAVA_CLIENT_ID;
  const clientSecret = process.env.STRAVA_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return json({ error: "server_not_configured", detail: "STRAVA_CLIENT_ID / STRAVA_CLIENT_SECRET are unset." }, 500);
  }

  let body: ExchangeBody;
  try {
    body = (await request.json()) as ExchangeBody;
  } catch {
    return json({ error: "invalid_json" }, 400);
  }

  const grantType = body.grant_type;
  if (grantType !== "authorization_code" && grantType !== "refresh_token") {
    return json({ error: "unsupported_grant_type" }, 400);
  }

  const form = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: grantType,
  });

  if (grantType === "authorization_code") {
    if (!body.code) return json({ error: "missing_code" }, 400);
    form.set("code", body.code);
  } else {
    if (!body.refresh_token) return json({ error: "missing_refresh_token" }, 400);
    form.set("refresh_token", body.refresh_token);
  }

  const upstream = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: form,
  });

  const payload = await upstream.text();
  if (!upstream.ok) {
    // Pass the status through, but not the raw upstream body verbatim —
    // it can echo request parameters back.
    return json({ error: "strava_rejected", status: upstream.status }, upstream.status);
  }

  return new Response(payload, {
    status: 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
