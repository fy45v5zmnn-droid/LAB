import { useCallback, useEffect, useState } from "react";
import { GlassCard, SectionTitle } from "../components/ui/GlassCard";
import { EmptyState, ErrorNote } from "../components/ui/States";
import { Sheet } from "../components/ui/Sheet";
import type { AppData } from "../lib/useAppData";
import { formatDuration, formatPace, shortDate } from "../lib/metrics";
import { clearActivities, clearStravaTokens, loadStravaTokens, saveStravaTokens } from "../lib/storage";
import {
  StravaError,
  buildAuthorizeUrl,
  consumeCallbackCode,
  exchangeCode,
  fetchActivities,
  isConfigured,
  readConfig,
  sportOf,
} from "../features/strava/api";
import { sportColorVar, sportLabel } from "../lib/plan";

type Status = "idle" | "connecting" | "loading" | "error";

export function Activities({ data }: { data: AppData }) {
  const { activities, replaceActivities } = data;
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [athlete, setAthlete] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualToken, setManualToken] = useState("");

  const cfg = readConfig();
  const configured = isConfigured(cfg);

  const sync = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const list = await fetchActivities(cfg);
      replaceActivities(list);
      setStatus("idle");
    } catch (e) {
      setError(e instanceof StravaError ? e.message : "Synchronisation impossible.");
      setStatus("error");
    }
  }, [cfg, replaceActivities]);

  // Pick up the stored session, and finish the OAuth round-trip if we
  // just came back from Strava with a code.
  useEffect(() => {
    const stored = loadStravaTokens();
    if (stored) {
      setConnected(true);
      setAthlete(stored.athleteName ?? null);
    }

    let code: string | null = null;
    try {
      code = consumeCallbackCode();
    } catch (e) {
      setError(e instanceof StravaError ? e.message : "Autorisation refusée.");
      setStatus("error");
      return;
    }
    if (!code) return;

    setStatus("connecting");
    exchangeCode(cfg, code)
      .then((tokens) => {
        setConnected(true);
        setAthlete(tokens.athleteName ?? null);
        return sync();
      })
      .catch((e: unknown) => {
        setError(e instanceof StravaError ? e.message : "Connexion impossible.");
        setStatus("error");
      });
    // Runs once on mount: the callback code is single-use.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function connect() {
    if (!configured) {
      setError("VITE_STRAVA_CLIENT_ID n'est pas défini. Renseigne-le, ou colle un jeton d'accès.");
      setStatus("error");
      return;
    }
    window.location.href = buildAuthorizeUrl(cfg);
  }

  function disconnect() {
    clearStravaTokens();
    clearActivities();
    replaceActivities([]);
    setConnected(false);
    setAthlete(null);
    setError(null);
    setStatus("idle");
  }

  function saveManual() {
    const token = manualToken.trim();
    if (!token) return;
    saveStravaTokens({ accessToken: token });
    setConnected(true);
    setManualOpen(false);
    setManualToken("");
    void sync();
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-ink-muted">Activités</p>
          <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
            Depuis <span className="grad-text">Strava</span>
          </h1>
          {athlete && <p className="mt-1 text-[12px] text-ink-muted">Connecté en tant que {athlete}</p>}
        </div>

        <div className="flex gap-2">
          {connected && (
            <button
              onClick={() => void sync()}
              disabled={status === "loading"}
              className="btn-grad grad-bg px-4 py-2 text-[13px] disabled:cursor-not-allowed"
            >
              {status === "loading" ? "Synchro…" : "Synchroniser"}
            </button>
          )}
          {connected ? (
            <button onClick={disconnect} className="btn-ghost px-4 py-2 text-[13px]">
              Déconnecter
            </button>
          ) : (
            <button onClick={connect} className="btn-grad grad-bg px-4 py-2 text-[13px]">
              Connecter Strava
            </button>
          )}
        </div>
      </header>

      {error && <ErrorNote>{error}</ErrorNote>}

      {status === "connecting" && (
        <GlassCard className="p-5">
          <p className="text-[13px] text-ink-muted">Finalisation de la connexion Strava…</p>
        </GlassCard>
      )}

      {!connected && (
        <>
          <EmptyState
            title="Pas encore connecté"
            body="Connecte ton compte Strava pour récupérer distance, allure, durée et dénivelé automatiquement. La récupération et le ressenti restent en saisie manuelle — Strava ne les mesure pas."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={connect} className="btn-grad grad-bg px-5 py-2.5 text-[13px]">
                  Connecter Strava
                </button>
                <button onClick={() => setManualOpen(true)} className="btn-ghost px-5 py-2.5 text-[13px]">
                  Coller un jeton
                </button>
              </div>
            }
          />

          {!configured && (
            <GlassCard className="p-5">
              <h3 className="text-[13px] font-semibold text-ink">Configuration requise</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink-muted">
                L&apos;échange du code OAuth contre un jeton exige le <code>client_secret</code> de ton
                application Strava, qui ne doit jamais partir dans le bundle navigateur. Définis{" "}
                <code>VITE_STRAVA_CLIENT_ID</code> pour le build, et{" "}
                <code>STRAVA_CLIENT_ID</code> / <code>STRAVA_CLIENT_SECRET</code> côté serveur pour la
                fonction <code>/api/strava/token</code>. Sans serveur, le collage de jeton fonctionne aussi.
              </p>
            </GlassCard>
          )}
        </>
      )}

      {connected && activities.length === 0 && status !== "loading" && (
        <EmptyState
          title="Aucune activité récupérée"
          body="Lance une synchronisation pour importer tes dernières sorties."
        />
      )}

      {activities.length > 0 && (
        <section>
          <SectionTitle title="Dernières sorties" note={`${activities.length} activités`} />
          <div className="flex flex-col gap-2.5">
            {activities.map((a, i) => {
              const sport = sportOf(a.type);
              return (
                <GlassCard key={a.id} interactive delay={i * 30} as="article" className="p-4">
                  <div className="flex items-start gap-3.5">
                    <span
                      className="mt-1.5 size-2.5 flex-shrink-0 rounded-full"
                      style={{ background: sportColorVar[sport] }}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <p className="truncate text-[13.5px] font-medium text-ink">{a.name}</p>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                          {sportLabel[sport]}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {shortDate(a.startDate.slice(0, 10))} · {a.distanceKm} km ·{" "}
                        {formatDuration(a.movingSeconds)} · {formatPace(a.distanceKm, a.movingSeconds)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-faint">
                        {a.elevationM} m D+
                        {a.averageHr ? ` · ${a.averageHr} bpm moy.` : ""}
                      </p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </section>
      )}

      <Sheet
        open={manualOpen}
        onClose={() => setManualOpen(false)}
        title="Jeton d'accès Strava"
        subtitle="Pour un hébergement statique sans fonction serveur."
        footer={
          <div className="flex gap-2">
            <button onClick={saveManual} disabled={!manualToken.trim()} className="btn-grad grad-bg flex-1 py-2.5 text-[13px]">
              Enregistrer
            </button>
            <button onClick={() => setManualOpen(false)} className="btn-ghost flex-1 py-2.5 text-[13px]">
              Annuler
            </button>
          </div>
        }
      >
        <p className="text-[12.5px] leading-relaxed text-ink-muted">
          Récupère un <code>access_token</code> depuis la page « My API Application » de Strava. Il est
          stocké dans ce navigateur uniquement et expire après quelques heures.
        </p>
        <input
          value={manualToken}
          onChange={(e) => setManualToken(e.target.value)}
          placeholder="access_token"
          className="glass-inset mt-4 w-full px-3 py-2.5 text-[13px] text-ink outline-none placeholder:text-ink-faint focus:border-accent-violet"
        />
      </Sheet>
    </div>
  );
}
