import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Stat = { label: string; value: number | null };

type Props = {
  href: string;
  brand: string;
  name: string | null | undefined;
  logo: string | null | undefined;
  fallbackLogo?: React.ReactNode;
  stats: [Stat, Stat];
  accent: "youtube" | "discord";
  loading?: boolean;
};

const accentRing: Record<Props["accent"], string> = {
  youtube: "ring-[var(--youtube)]/40",
  discord: "ring-[var(--discord)]/40",
};
const accentGlow: Record<Props["accent"], string> = {
  youtube: "bg-[var(--gradient-youtube)]",
  discord: "bg-[var(--gradient-discord)]",
};

function fmt(n: number) {
  return new Intl.NumberFormat("pt-BR").format(n);
}

function AnimatedNumber({ value }: { value: number | null }) {
  const [display, setDisplay] = useState<number | null>(value);
  useEffect(() => {
    if (value === null) return setDisplay(null);
    const from = display ?? 0;
    const to = value;
    if (from === to) return;
    const start = performance.now();
    const dur = 700;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  if (display === null)
    return <span className="text-xl font-semibold text-muted-foreground">—</span>;
  return (
    <span className="block text-xl md:text-2xl font-semibold tracking-tight tabular-nums text-(--offwhite) truncate">
      {fmt(display)}
    </span>
  );
}

export function ChannelCard({
  href,
  brand,
  name,
  logo,
  fallbackLogo,
  stats,
  accent,
  loading,
}: Props) {
  return (
    <div className="glass rounded-3xl p-5 md:p-6 relative overflow-hidden h-full flex flex-col justify-center">
      <div
        className={cn(
          "absolute -top-20 -right-16 w-56 h-56 rounded-full opacity-25 blur-3xl",
          accentGlow[accent],
        )}
      />
      <div className="flex items-center gap-4 md:gap-5 relative">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "shrink-0 relative w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden ring-2 ring-offset-2 ring-offset-background transition hover:scale-[1.03]",
            accentRing[accent],
          )}
          aria-label={`Abrir ${brand}`}
        >
          {logo ? (
            <img
              src={logo}
              alt={name ?? brand}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              className={cn("w-full h-full grid place-items-center text-white", accentGlow[accent])}
            >
              {fallbackLogo}
            </div>
          )}
        </a>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {brand}
              </div>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="block font-semibold truncate hover:text-primary transition"
              >
                {name ?? "—"}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/5 border border-white/5 px-3 py-2">
                {loading && s.value === null ? (
                  <div className="h-7 w-16 rounded bg-muted animate-pulse" />
                ) : (
                  <AnimatedNumber value={s.value} />
                )}
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground mt-0.5">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
