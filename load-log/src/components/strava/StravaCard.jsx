import { useCallback, useEffect, useState } from "react";
import { GlassCard } from "../ui/GlassCard";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import {
  beginAuth,
  clearToken,
  completeAuthFromUrl,
  fetchConfig,
  fetchRecentActivities,
  getStoredToken,
} from "../../lib/strava";

const STRAVA_ORANGE = "#fc4c02";

export function StravaCard({ onActivities }) {
  const [config, setConfig] = useState(null); // null = still checking
  const [token, setToken] = useState(() => getStoredToken());
  const [status, setStatus] = useState("idle"); // idle | syncing | error
  const [message, setMessage] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  const sync = useCallback(async () => {
    setStatus("syncing");
    setMessage(null);
    try {
      const activities = await fetchRecentActivities({ days: 60 });
      onActivities(activities);
      setLastSync(new Date());
      setStatus("idle");
      setMessage(
        activities.length
          ? `Synced ${activities.length} ${activities.length === 1 ? "activity" : "activities"}.`
          : "No activities found in the last 60 days.",
      );
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
      setToken(getStoredToken());
    }
  }, [onActivities]);

  // Check server config, and finish the OAuth redirect if we came back with a code.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cfg = await fetchConfig();
      if (cancelled) return;
      setConfig(cfg);
      try {
        const athlete = await completeAuthFromUrl();
        if (cancelled) return;
        if (athlete) {
          setToken(getStoredToken());
          setMessage(`Connected as ${athlete.firstname ?? "athlete"}.`);
          sync();
        }
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setMessage(err.message);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sync]);

  function disconnect() {
    clearToken();
    setToken(null);
    setMessage("Disconnected from Strava.");
    setStatus("idle");
  }

  const connected = Boolean(token?.refreshToken);

  return (
    <GlassCard lift className="animate-rise flex flex-col gap-4" style={{ animationDelay: "240ms" }}>
      <div className="flex items-start gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-xl"
          style={{ background: `${STRAVA_ORANGE}1f`, color: STRAVA_ORANGE }}
        >
          <Icon name="link" className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold tracking-tight">Strava</h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            {connected
              ? "Runs and rides sync automatically."
              : "Pull in distance, pace, duration and elevation."}
          </p>
        </div>
      </div>

      {config === null && <div className="skeleton h-10 w-full" />}

      {config?.configured === false && (
        <div className="rounded-2xl border border-warn/25 bg-warn/8 px-3.5 py-3">
          <p className="text-sm font-semibold text-ink">Not configured yet</p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
            Add <code className="rounded bg-ink/8 px-1 py-0.5 text-[12px]">STRAVA_CLIENT_ID</code> and{" "}
            <code className="rounded bg-ink/8 px-1 py-0.5 text-[12px]">STRAVA_CLIENT_SECRET</code> to
            your deployment's environment variables, then redeploy. Setup steps are in the README.
            Until then, log sessions by hand.
          </p>
        </div>
      )}

      {config?.configured && !connected && (
        <Button variant="primary" onClick={() => beginAuth(config.clientId)}>
          <Icon name="link" className="size-4" />
          Connect Strava
        </Button>
      )}

      {config?.configured && connected && (
        <>
          {token.athlete && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/50 px-3 py-2">
              {token.athlete.profile && (
                <img
                  src={token.athlete.profile}
                  alt=""
                  className="size-8 rounded-full object-cover"
                />
              )}
              <span className="text-sm font-semibold">
                {token.athlete.firstname} {token.athlete.lastname}
              </span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="quiet" onClick={sync} disabled={status === "syncing"}>
              <Icon
                name="refresh"
                className={status === "syncing" ? "size-4 animate-spin" : "size-4"}
              />
              {status === "syncing" ? "Syncing…" : "Sync now"}
            </Button>
            <Button variant="ghost" onClick={disconnect}>
              Disconnect
            </Button>
          </div>
        </>
      )}

      {message && (
        <p
          className={
            status === "error"
              ? "flex items-start gap-1.5 text-[13px] font-medium text-bad"
              : "text-[13px] text-ink-muted"
          }
        >
          {status === "error" && <Icon name="alert" className="mt-0.5 size-3.5 shrink-0" />}
          {message}
        </p>
      )}

      {lastSync && status !== "error" && (
        <p className="-mt-2 text-[11px] text-ink-faint">
          Last synced {lastSync.toLocaleTimeString()}
        </p>
      )}
    </GlassCard>
  );
}
