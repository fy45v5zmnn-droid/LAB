/**
 * Strava token exchange + refresh.
 *
 * This has to run on a server. Strava's OAuth requires `client_secret` on the
 * token endpoint and does not support PKCE for public clients, so doing the
 * exchange in browser JavaScript would publish the secret to anyone who opens
 * devtools. The browser sends only the short-lived authorization code (or a
 * refresh token) here; the secret never leaves the server.
 *
 * Deploys as-is on Vercel (/api/strava/token). For Netlify, see netlify.toml
 * which redirects /api/* to the bundled function.
 *
 * Required environment variables:
 *   STRAVA_CLIENT_ID
 *   STRAVA_CLIENT_SECRET
 */

const TOKEN_URL = "https://www.strava.com/oauth/token";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const clientId = process.env.STRAVA_CLIENT_ID;
  const clientSecret = process.env.STRAVA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(500).json({
      error: "not_configured",
      message:
        "STRAVA_CLIENT_ID and STRAVA_CLIENT_SECRET are not set on the server. See README.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "invalid_json" });
    }
  }

  const { code, refreshToken } = body || {};
  if (!code && !refreshToken) {
    return res.status(400).json({ error: "missing_code_or_refresh_token" });
  }

  const params = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    ...(code
      ? { code, grant_type: "authorization_code" }
      : { refresh_token: refreshToken, grant_type: "refresh_token" }),
  });

  try {
    const upstream = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: "strava_error",
        message: data?.message || "Strava rejected the token request.",
        detail: data?.errors,
      });
    }

    // Return only what the client needs — never echo the secret back.
    return res.status(200).json({
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: data.expires_at,
      athlete: data.athlete
        ? {
            id: data.athlete.id,
            firstname: data.athlete.firstname,
            lastname: data.athlete.lastname,
            profile: data.athlete.profile_medium || data.athlete.profile,
          }
        : undefined,
    });
  } catch (err) {
    return res.status(502).json({ error: "upstream_unreachable", message: String(err) });
  }
}
