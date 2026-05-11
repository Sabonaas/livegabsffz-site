import { SCHEDULE } from "@/lib/schedule";

const ORDER = [1, 2, 3, 4, 5, 6, 0]; // Seg → Dom

function isLiveNow(entry: { dayIndex: number; start: string; end: string }) {
  const now = new Date();
  if (now.getDay() !== entry.dayIndex) return false;
  const [sh, sm] = entry.start.split(":").map(Number);
  const [eh, em] = entry.end.split(":").map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const startMin = sh * 60 + sm;
  let endMin = eh * 60 + em;
  if (endMin <= startMin) endMin += 24 * 60;
  return cur >= startMin && cur <= endMin;
}

export function ScheduleList() {
  const today = new Date().getDay();
  const sorted = [...SCHEDULE].sort(
    (a, b) => ORDER.indexOf(a.dayIndex) - ORDER.indexOf(b.dayIndex),
  );

  return (
    <section className="glass rounded-3xl p-6">
      <header className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold tracking-tight">Agenda da semana</h3>
          <p className="text-xs text-muted-foreground">Horário de Brasília</p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {sorted.length} lives
        </span>
      </header>
      <ul className="space-y-2">
        {sorted.map((e) => {
          const isToday = e.dayIndex === today;
          const live = isLiveNow(e);
          return (
            <li
              key={e.day}
              className={`flex items-center gap-4 p-3 rounded-xl border transition ${
                live
                  ? "border-(--live)/50 bg-(--live)/10"
                  : isToday
                    ? "border-primary/30 bg-primary/5"
                    : "border-transparent hover:border-border hover:bg-muted/30"
              }`}
            >
              <div className="w-12 text-center">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  {e.day}
                </div>
                {isToday && (
                  <div className="text-[9px] mt-0.5 font-semibold text-primary">HOJE</div>
                )}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{e.title ?? "Live"}</div>
                <div className="text-xs text-muted-foreground font-mono">
                  {e.start} – {e.end}
                </div>
              </div>
              {live && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-live text-white">
                  ● ao vivo
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
