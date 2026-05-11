// Edite aqui seus horários de live (formato 24h, fuso de Brasília considerado pelo navegador do visitante).
export type ScheduleEntry = {
  day: "Seg" | "Ter" | "Qua" | "Qui" | "Sex" | "Sáb" | "Dom";
  dayIndex: number; // 0=Dom, 1=Seg ... 6=Sáb
  start: string; // "HH:MM"
  end: string;
  title?: string;
};

export const SCHEDULE: ScheduleEntry[] = [
  { day: "Seg", dayIndex: 1, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 10" },
  { day: "Ter", dayIndex: 2, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 11" },
  { day: "Qua", dayIndex: 3, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 12" },
  { day: "Qui", dayIndex: 4, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 13" },
  { day: "Sex", dayIndex: 5, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 14" },
  { day: "Sáb", dayIndex: 6, start: "18:00", end: "22:00", title: "🔴RANKEDS ON | GOLD 2-Live 15" },
];
