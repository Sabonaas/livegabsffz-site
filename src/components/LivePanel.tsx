import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getTwitchVods } from "@/lib/stats.functions";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";

export function LivePanel({
  live,
  login,
  startedAt,
}: {
  live: boolean;
  login: string;
  startedAt?: string | null;
}) {
  const [parent, setParent] = useState<string>("");
  const [uptime, setUptime] = useState<string>("");
  const [showVods, setShowVods] = useState(false);
  const [vodIdx, setVodIdx] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") setParent(window.location.hostname);
  }, []);

  useEffect(() => {
    if (!live || !startedAt) return;
    const tick = () => {
      const ms = Date.now() - new Date(startedAt).getTime();
      const h = Math.floor(ms / 3_600_000);
      const m = Math.floor((ms % 3_600_000) / 60_000);
      const s = Math.floor((ms % 60_000) / 1000);
      setUptime(`${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [live, startedAt]);

  const vodsQuery = useQuery({
    queryKey: ["twitch-vods"],
    queryFn: () => getTwitchVods(),
    enabled: !live,
    staleTime: 5 * 60_000,
  });

  const vods = useMemo(() => vodsQuery.data?.vods ?? [], [vodsQuery.data]);
  const currentVod = vods[vodIdx];
  useEffect(() => {
    if (vods.length > 0) {
      setVodIdx(0);
    }
  }, [vods]);

  return (
    <section className="glass rounded-3xl overflow-hidden">
      <header className="flex items-center justify-between gap-3 p-5 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <div
              className={`w-3 h-3 rounded-full ${live ? "bg-live animate-pulse-live" : "bg-muted-foreground/60"}`}
            />
            {live && <div className="absolute inset-0 rounded-full bg-live blur-md opacity-70" />}
          </div>
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground truncate">
              {live ? "Ao vivo agora" : currentVod ? "Live passada" : "Offline"}
            </div>
            <div className="text-base font-medium truncate">
              {currentVod ? currentVod.title : `twitch.tv/${login}`}
            </div>
          </div>
        </div>
        {live && uptime && (
          <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full shrink-0">
            {uptime}
          </span>
        )}
      </header>

      {live ? (
        <div className="aspect-video bg-black">
          {parent && (
            <iframe
              title="Twitch live"
              src={`https://player.twitch.tv/?channel=${login}&parent=${parent}&autoplay=true&muted=false`}
              allowFullScreen
              className="w-full h-full"
            />
          )}
        </div>
      ) : currentVod && parent ? (
        <div className="aspect-video bg-black">
          <iframe
            key={currentVod.id}
            title={currentVod.title}
            src={`https://player.twitch.tv/?video=v${currentVod.id}&parent=${parent}&autoplay=true&muted=true`}
            allowFullScreen
            className="w-full h-full"
          />
        </div>
      ) : (
        <div className="aspect-video relative grid place-items-center bg-linear-to-br from-card to-background">
          <div className="absolute inset-0 opacity-30 bg-(--gradient-twitch)" />
          <div className="relative text-center px-6">
            <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-3">
              Stream offline
            </div>
            <h2 className="text-2xl md:text-3xl font-semibold mb-2">
              Volto logo na próxima live ✨
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Enquanto isso, dá pra rever as últimas lives.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              <button
                onClick={() => {
                  setShowVods(true);
                  setVodIdx(0);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-(--gradient-twitch) text-white shadow-lg hover:opacity-90 transition disabled:opacity-50"
                disabled={vodsQuery.isLoading}
              >
                <Play className="w-4 h-4 fill-white" />
                {vodsQuery.isLoading ? "Carregando..." : "Ver lives passadas"}
              </button>
              <a
                href={`https://twitch.tv/${login}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white/10 hover:bg-white/15 transition"
              >
                Seguir na Twitch
              </a>
            </div>
            {showVods && !vodsQuery.isLoading && vods.length === 0 && (
              <p className="text-xs text-muted-foreground mt-4">Nenhuma live passada disponível.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
