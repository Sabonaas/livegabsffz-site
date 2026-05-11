import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: number | null;
  hint?: string;
  icon: React.ReactNode;
  accent: "twitch" | "youtube" | "discord" | "live";
  loading?: boolean;
};

const accentBg: Record<Props["accent"], string> = {
  twitch: "bg-[var(--gradient-twitch)]",
  youtube: "bg-[var(--gradient-youtube)]",
  discord: "bg-[var(--gradient-discord)]",
  live: "bg-[var(--gradient-live)]",
};

function formatNumber(n: number): string {
  return new Intl.NumberFormat("pt-BR").format(n);
}

export function StatCard({ label, value, hint, icon, accent, loading }: Props) {
  const [display, setDisplay] = useState<number | null>(value);

  useEffect(() => {
    if (value === null || display === value) {
      setDisplay(value);
      return;
    }
    const from = display ?? 0;
    const to = value;
    const duration = 700;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden group">
      <div
        className={cn(
          "absolute -top-12 -right-12 w-40 h-40 rounded-full opacity-30 blur-2xl",
          accentBg[accent],
        )}
      />
      <div className="flex items-center justify-between relative">
        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">
          {label}
        </span>
        <div
          className={cn(
            "w-9 h-9 rounded-xl grid place-items-center text-white shadow-lg",
            accentBg[accent],
          )}
        >
          {icon}
        </div>
      </div>
      <div className="relative">
        {loading && display === null ? (
          <div className="h-9 w-32 rounded-md bg-muted animate-pulse" />
        ) : display === null ? (
          <div className="text-2xl font-semibold text-muted-foreground">—</div>
        ) : (
          <div className="text-3xl md:text-4xl font-semibold tracking-tight tabular-nums">
            {formatNumber(display)}
          </div>
        )}
        {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
      </div>
    </div>
  );
}
