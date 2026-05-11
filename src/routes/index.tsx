import { createFileRoute } from "@tanstack/react-router";

// update
import { useQuery } from "@tanstack/react-query";
import { Youtube, Radio } from "lucide-react";
import { getDiscordStats, getTwitchStatus, getYouTubeStats } from "@/lib/stats.functions";
import { ChannelCard } from "@/components/ChannelCard";
import { LivePanel } from "@/components/LivePanel";
import { ScheduleList } from "@/components/ScheduleList";
import { useEffect, useState } from "react";
// ...existing code...

export const Route = createFileRoute("/")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Gabsffz — Dashboard" },
      {
        name: "description",
        content: "Agenda de lives, status ao vivo e estatísticas em tempo real.",
      },
    ],
  }),
});

const REFRESH_MS = 30_000;

function Dashboard() {
  const twitch = useQuery({
    queryKey: ["twitch"],
    queryFn: () => getTwitchStatus(),
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
  });
  const discord = useQuery({
    queryKey: ["discord"],
    queryFn: () => getDiscordStats(),
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
  });
  const youtube = useQuery({
    queryKey: ["youtube"],
    queryFn: () => getYouTubeStats(),
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: true,
  });

  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const live = twitch.data?.live ?? false;

  return (
    <main className="min-h-screen px-4 sm:px-8 py-8 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2">
            <span
              className={`w-2 h-2 rounded-full ${live ? "bg-live animate-pulse-live" : "bg-muted-foreground/50"}`}
            />
            {live ? "Online" : "Offline"} · atualiza a cada 30s
          </div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-balance">
            Olá, sou{" "}
            <span className="bg-linear-to-r from-twitch via-primary to-youtube bg-clip-text text-transparent">
              Gabsffz
            </span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Meu painel para a comunidade — Twitch · YouTube · Discord
          </p>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            Hora local
          </div>
          <div className="text-2xl font-mono tabular-nums">{now}</div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <LivePanel
            live={live}
            login={twitch.data?.login ?? "Gabsffz"}
            startedAt={twitch.data?.startedAt}
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <ChannelCard
              href="https://www.youtube.com/channel/UCgpme_m9-V4GYzAl3MkSoKA"
              brand="YouTube"
              name={youtube.data?.title ?? "Canal"}
              logo={
                youtube.data?.avatar ??
                "https://yt3.googleusercontent.com/3lWtf-7pJ3yQSZDVNm-w01sNeStvVJq9oZtbqA8SA6MF5Oz7Sa8Kzv_1sfjuvofBoOUERetr=s160-c-k-c0x00ffffff-no-rj"
              }
              fallbackLogo={<Youtube className="w-8 h-8" />}
              accent="youtube"
              loading={youtube.isLoading}
              stats={[
                { label: "Inscritos", value: youtube.data?.subscribers ?? null },
                { label: "Visualizações", value: youtube.data?.views ?? null },
              ]}
            />
            <ChannelCard
              href="https://discord.gg/R8RH4wnpXp"
              brand="Discord"
              name={discord.data?.name ?? "Servidor"}
              logo={
                discord.data?.icon ??
                "https://media.discordapp.net/attachments/1470159512961810514/1472097459990827232/unnamed_2.jpg?format=webp&width=320&height=320"
              }
              accent="discord"
              loading={discord.isLoading}
              stats={[
                { label: "Membros", value: discord.data?.members ?? null },
                { label: "Online agora", value: discord.data?.online ?? null },
              ]}
            />
          </div>
        </div>

        <aside className="space-y-6">
          {live ? (
            <section className="glass rounded-3xl overflow-hidden">
              <div className="p-5 border-b border-border">
                <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Chat ao vivo
                </div>

                <h3 className="text-lg font-semibold tracking-tight mt-1">Twitch Chat</h3>
              </div>

              <div className="w-full h-155 overflow-hidden">
                <iframe
                  src="https://streamelements.com/overlay/6a0141874f88d0e6dc389b52/TYtJx0X7fsz5NdoHXos2tDr8RzVoQ7XeItjsLP5hx1fOaUeI"
                  className="w-full h-155 rounded-3xl"
                  style={{
                    border: "none",
                    background: "transparent",
                  }}
                />
              </div>
            </section>
          ) : (
            <ScheduleList />
          )}

          <div className="glass rounded-3xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <Radio className="w-4 h-4 text-twitch" />
              <h3 className="text-sm font-semibold tracking-tight uppercase">Status</h3>
            </div>
            <ul className="text-sm space-y-2">
              <li className="flex justify-between">
                <span className="text-muted-foreground">Twitch</span>
                <Dot ok={!twitch.isError} />
              </li>
              <li className="flex justify-between">
                <span className="text-muted-foreground">YouTube</span>
                <Dot ok={!youtube.isError && !youtube.data?.error} />
              </li>
              <li className="flex justify-between">
                <span className="text-muted-foreground">Discord</span>
                <Dot ok={!discord.isError && !discord.data?.error} />
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <footer className="mt-12 text-center text-xs text-muted-foreground">
        Atualizando automaticamente · Última sincronização há poucos segundos
      </footer>
    </main>
  );
}

function Dot({ ok }: { ok: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 text-xs">
      <span className={`w-2 h-2 rounded-full ${ok ? "bg-emerald-400" : "bg-destructive"}`} />
      {ok ? "OK" : "erro"}
    </span>
  );
}
