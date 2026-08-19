/**
 * Reports whether Strava is configured on the server, and hands the browser
 * the client_id (public by design — it appears in the authorize URL).
 * The client uses this to decide between the "Connect" flow and the
 * "not configured" state, without ever needing the secret.
 */
export default function handler(req, res) {
  const clientId = process.env.STRAVA_CLIENT_ID;
  const configured = Boolean(clientId && process.env.STRAVA_CLIENT_SECRET);

  res.setHeader("Cache-Control", "public, max-age=60");
  return res.status(200).json({
    configured,
    clientId: configured ? clientId : null,
  });
}
