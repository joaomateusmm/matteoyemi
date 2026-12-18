"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, Loader2, MapPin } from "lucide-react";

type StoreData = {
  profile: Record<string, any>;
  vaccines: Record<string, any>;
  appointments: Record<string, any>;
  meds: Record<string, any>;
  medlog: Record<string, any>;
  daylog: Record<string, any>;
  growth: Record<string, any>;
};

type UpcomingItem = {
  date: string;
  title: string;
  sub?: string;
  mapsUrl?: string;
  href: string;
};

// Aceita só links do Google Maps (evita javascript:, sites estranhos etc.).
// Também aceita texto colado do app ("Clínica X https://maps.app.goo.gl/abc").
function normalizeMapsUrl(raw?: string | null): string {
  if (!raw) return "";
  for (const token of String(raw).trim().split(/\s+/)) {
    if (!token.includes(".")) continue;
    try {
      const u = new URL(
        /^https?:\/\//i.test(token) ? token : `https://${token}`,
      );
      if (u.protocol !== "https:" && u.protocol !== "http:") continue;
      const h = u.hostname.toLowerCase();
      const path = u.pathname.toLowerCase();
      const isGoogle =
        /^(?:[\w-]+\.)*google\.(?:com|[a-z]{2}|com?\.[a-z]{2})$/.test(h);
      const ok =
        h === "maps.app.goo.gl" ||
        (h === "goo.gl" && path.startsWith("/maps")) ||
        (h === "g.co" && path.startsWith("/kgs")) ||
        (isGoogle && (h.startsWith("maps.") || path.startsWith("/maps")));
      if (ok) return u.toString();
    } catch {
      /* token não é URL, tenta o próximo */
    }
  }
  return "";
}

function MapsButton({
  url,
  iconOnly = false,
}: {
  url?: string | null;
  iconOnly?: boolean;
}) {
  const href = normalizeMapsUrl(url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Abrir no Google Maps"
      className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text no-underline hover:bg-blue-soft active:scale-95 transition duration-300"
    >
      <MapPin size={16} aria-hidden="true" />
      <span className={iconOnly ? "hidden sm:inline" : ""}>Maps</span>
    </a>
  );
}

const EMPTY_DATA: StoreData = {
  profile: {},
  vaccines: {},
  appointments: {},
  meds: {},
  medlog: {},
  daylog: {},
  growth: {},
};

const pad = (n: number) => (n < 10 ? "0" + n : "" + n);
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseD(s: string) {
  const p = s.split("-").map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}
function toISO(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function addDays(s: string, n: number) {
  const d = parseD(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
}
function addMonths(s: string, m: number) {
  const p = s.split("-").map(Number);
  const d = new Date(p[0], p[1] - 1 + m, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(p[2], last));
  return toISO(d);
}
function diffDays(a: string, b: string) {
  return Math.round((parseD(b).getTime() - parseD(a).getTime()) / 86400000);
}
function fmtShort(s: string) {
  if (!s) return "";
  const t = todayISO();
  if (s === t) return "Hoje";
  if (s === addDays(t, 1)) return "Amanhã";
  if (s === addDays(t, -1)) return "Ontem";
  const d = parseD(s);
  const wd = [
    "Domingo",
    "Segunda",
    "Terça",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sábado",
  ][d.getDay()];
  const mo = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ][d.getMonth()];
  return `${wd}, ${d.getDate()} de ${mo}`;
}
function fmtCompact(s: string) {
  if (!s) return "";
  const t = todayISO();
  if (s === t) return "Hoje";
  if (s === addDays(t, 1)) return "Amanhã";
  if (s === addDays(t, -1)) return "Ontem";
  const d = parseD(s);
  const wd = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"][d.getDay()];
  const mo = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ][d.getMonth()];
  return `${wd}, ${d.getDate()} ${mo}`;
}
function fmtDM(s: string) {
  if (!s) return "";
  const p = s.split("-");
  return `${p[2]}/${p[1]}/${p[0]}`;
}
function ageText(birth?: string) {
  if (!birth) return "";
  const t = todayISO();
  const days = diffDays(birth, t);
  if (days < 0) return "";
  if (days === 0) return "Nasceu hoje";
  if (days < 14) return `${days} ${days === 1 ? "dia" : "dias"} de vida`;
  if (days < 56) {
    const w = Math.floor(days / 7);
    const d = days % 7;
    return `${w} semanas${d ? ` e ${d} ${d === 1 ? "dia" : "dias"}` : ""} de vida`;
  }
  const p = birth.split("-").map(Number);
  const n = new Date();
  let m = (n.getFullYear() - p[0]) * 12 + (n.getMonth() + 1 - p[1]);
  if (n.getDate() < p[2]) m--;
  m = Math.max(0, m);
  const d2 = diffDays(addMonths(birth, m), t);
  return `${m} ${m === 1 ? "mês" : "meses"}${d2 ? ` e ${d2} ${d2 === 1 ? "dia" : "dias"}` : ""} de vida`;
}
function agoText(ts: number | string) {
  const ms = typeof ts === "number" ? ts : new Date(ts).getTime();
  if (Number.isNaN(ms)) return "Sem registro";
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h < 24
    ? r
      ? `há ${h}h${pad(r)}`
      : `há ${h}h`
    : `há ${Math.floor(h / 24)}d`;
}
function medSlots(m: any, date: string): string[] {
  if (m.mode === "prn" || !m.start) return [];
  if (date < m.start) return [];
  if (m.end && date > m.end) return [];
  if (m.endedAt && date >= m.endedAt) return [];
  if (
    m.mode === "weekdays" &&
    !(m.weekdays || []).includes(parseD(date).getDay())
  )
    return [];
  if (
    m.mode === "interval" &&
    diffDays(m.start, date) % (m.everyDays || 1) !== 0
  )
    return [];
  return (m.times || []).slice().sort();
}

export default function HojePage() {
  const [data, setData] = useState<StoreData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [upcomingModal, setUpcomingModal] = useState<"vac" | "apt" | null>(
    null,
  );
  const [togglingKey, setTogglingKey] = useState<string | null>(null);

  async function loadData() {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function toggleMedDose(medId: string, time: string, isDone: boolean) {
    const key = `${medId}|${time}`;
    setTogglingKey(key);
    try {
      const t = todayISO();
      const cur = data.medlog[t] || { doses: {} };
      const doses = { ...(cur.doses || {}) };
      if (isDone) delete doses[key];
      else doses[key] = { at: Date.now() };
      await fetch(`/api/data/medlog/${t}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doses }),
      });
      setData((prev) => ({
        ...prev,
        medlog: { ...prev.medlog, [t]: { doses } },
      }));
      showToast(isDone ? "Desmarcado" : "Dose registrada");
    } finally {
      setTogglingKey(null);
    }
  }

  const profile = data.profile?.main || {};
  const t = todayISO();
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();

  // Build today's tasks (meds, vaccines, appointments)
  const meds = Object.entries(data.meds || {}).map(([id, v]) => ({ id, ...v }));
  const vaccines = Object.entries(data.vaccines || {}).map(([id, v]) => ({
    id,
    ...v,
  }));
  const appointments = Object.entries(data.appointments || {}).map(
    ([id, v]) => ({ id, ...v }),
  );
  const medlogToday = data.medlog?.[t]?.doses || {};

  const tasks: any[] = [];
  meds.forEach((m) => {
    medSlots(m, t).forEach((time) => {
      const done = !!medlogToday[`${m.id}|${time}`];
      const [hh, mm] = time.split(":").map(Number);
      const mins = hh * 60 + mm;
      tasks.push({
        kind: "med",
        id: m.id,
        time,
        title: `${m.name}${m.dose ? ` (${m.dose})` : ""}`,
        sub: done
          ? "Tomado"
          : mins < nowMin - 30
            ? "Atrasado"
            : "Horário de hoje",
        done,
        late: !done && mins < nowMin - 30,
      });
    });
  });

  vaccines.forEach((v) => {
    const isDone = !!(v.doneDate || v.doneAt);
    if (
      (v.due && v.due <= t && (!isDone || v.doneDate === t)) ||
      v.doneDate === t
    ) {
      tasks.push({
        kind: "vac",
        id: v.id,
        time: "",
        title: `Vacina: ${v.name}`,
        sub: isDone
          ? "Aplicada"
          : v.due < t
            ? `Atrasada desde ${fmtDM(v.due)}`
            : "Prevista para hoje",
        done: isDone,
        late: !isDone && v.due < t,
      });
    }
  });

  appointments.forEach((a) => {
    const isDone = !!(a.doneDate || a.doneAt);
    if (
      (a.date && a.date <= t && (!isDone || a.doneDate === t)) ||
      a.doneDate === t
    ) {
      tasks.push({
        kind: "apt",
        id: a.id,
        time: a.time || "",
        title: a.title || "Compromisso",
        sub: isDone
          ? "Realizado"
          : a.date < t
            ? `Atrasado (${fmtDM(a.date)})`
            : a.place || "Hoje",
        done: isDone,
        late: !isDone && a.date < t,
        mapsUrl: a.mapsUrl,
      });
    }
  });

  const doneCount = tasks.filter((x) => x.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  // Recent daylog events for quick cards
  const dayEvents = Object.values(data.daylog?.[t]?.events || {}) as any[];
  const lastOf = (type: string) =>
    dayEvents.filter((e) => e.type === type).sort((a, b) => b.t - a.t)[0] ||
    null;

  const prnMeds = meds.filter((m) => !m.endedAt && m.mode === "prn");

  // Próximas vacinas pendentes (futuras)
  const upcomingVaccines: UpcomingItem[] = vaccines
    .filter((v) => !v.doneDate && !v.doneAt && v.due && v.due > t)
    .map((v) => ({
      date: v.due,
      title: `Vacina: ${v.name}${v.dose ? ` (${v.dose})` : ""}`,
      href: "/vacinas",
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // Próximos agendamentos: todos os compromissos futuros ainda não realizados
  const upcomingApts: UpcomingItem[] = appointments
    .filter((a) => !a.doneDate && !a.doneAt && a.date && a.date > t)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.time || "99:99").localeCompare(b.time || "99:99"),
    )
    .map((a) => ({
      date: a.date,
      title: a.title || "Compromisso",
      sub: [a.time, a.place].filter(Boolean).join(" · "),
      mapsUrl: a.mapsUrl,
      href: "/agenda",
    }));

  const modalList =
    upcomingModal === "vac"
      ? upcomingVaccines
      : upcomingModal === "apt"
        ? upcomingApts
        : [];

  // Next milestone
  let milestone: { m: number; d: string; left: number } | null = null;
  if (profile.birth) {
    for (let m = 1; m <= 36; m++) {
      const d = addMonths(profile.birth, m);
      if (d >= t) {
        milestone = { m, d, left: diffDays(t, d) };
        break;
      }
    }
  }

  return (
    <>
      <main>
        {loading ? (
          <div className="mb-3.5 rounded-[22px] border border-line bg-surface px-4 py-10 text-center text-ink2 shadow-[0_8px_22px_-16px_var(--shadow)]">
            Abrindo o diário do Matteo…
          </div>
        ) : (
          <>
            <section className="mb-3.5 rounded-[22px] border border-(--sun-line) bg-(--sun-soft) p-4 text-ink shadow-[0_8px_22px_-16px_var(--shadow)]">
              <div className="mb-2.5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[.78rem] font-extrabold uppercase tracking-[.06em] text-(--sun-ink)">
                    Pra hoje
                  </p>
                  <h2 className="mt-0.5 font-(family-name:--f-display) text-[1.45rem]/[1.15] font-semibold">
                    {fmtShort(t)}
                  </h2>
                </div>
                <div className="min-w-15.5 rounded-[14px] bg-surface px-3 py-2 text-center font-(family-name:--f-display) text-[1.35rem]/[1] font-semibold text-ink">
                  {doneCount}/{tasks.length}
                  <small className="mt-0.5 block font-(family-name:--f-body) text-[.65rem]/[1.2] font-bold uppercase tracking-wider text-ink2">
                    feitos
                  </small>
                </div>
              </div>
              <div className="mb-3 h-2.5 overflow-hidden rounded-full bg-surface">
                <i
                  className="block h-full rounded-full bg-sky-700 transition-[width] duration-400 ease-[ease]"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {tasks.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-(--sun-line) bg-surface px-2 py-3.5 text-center text-ink2">
                  Tudo tranquilo por aqui hoje.
                </p>
              ) : (
                <ul className="grid gap-2">
                  {tasks.map((tk, i) => (
                    <li
                      key={`${tk.kind}-${tk.id}-${i}`}
                      className={`grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-2xl border px-3 py-2.5 ${
                        tk.late
                          ? "border-rose bg-(--rose-soft)"
                          : "border-line bg-surface"
                      } ${tk.done ? "opacity-85" : ""}`}
                    >
                      {tk.kind === "med" ? (
                        <button
                          type="button"
                          className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full shadow-sm shadow-black/30 p-0 transition duration-300 active:scale-95 ${
                            tk.done
                              ? "border-sky-800 bg-sky-700 text-white hover:bg-sky-900"
                              : tk.late
                                ? "border-rose bg-surface text-(--mint-ink) hover:bg-blue-soft"
                                : "border-blue bg-surface text-(--mint-ink) hover:bg-blue-soft"
                          }`}
                          onClick={() => toggleMedDose(tk.id, tk.time, tk.done)}
                          disabled={togglingKey === `${tk.id}|${tk.time}`}
                          aria-label={
                            tk.done ? "Desmarcar" : "Marcar como feito"
                          }
                        >
                          {togglingKey === `${tk.id}|${tk.time}` ? (
                            <Loader2
                              size={18}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : tk.done ? (
                            <Check
                              size={20}
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                          ) : (
                            ""
                          )}
                        </button>
                      ) : (
                        <Link
                          className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full shadow-sm shadow-black/30 p-0 transition duration-300 active:scale-95 ${
                            tk.done
                              ? "border-sky-800 bg-sky-700 text-white hover:bg-sky-900"
                              : tk.late
                                ? "border-rose bg-surface text-(--mint-ink) hover:bg-blue-soft"
                                : "border-blue bg-surface text-(--mint-ink) hover:bg-blue-soft"
                          }`}
                          href={tk.kind === "vac" ? "/vacinas" : "/agenda"}
                          aria-label="Abrir"
                        >
                          {tk.done ? (
                            <Check
                              size={20}
                              strokeWidth={2.5}
                              aria-hidden="true"
                            />
                          ) : (
                            <ArrowRight
                              size={20}
                              strokeWidth={2.2}
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      )}
                      <div className="min-w-0">
                        <div className="font-extrabold wrap-anywhere">
                          {tk.title}
                        </div>
                        <div
                          className={`text-[.85rem] wrap-anywhere ${
                            tk.late ? "font-bold text-rose-ink" : "text-ink2"
                          }`}
                        >
                          {tk.sub}
                        </div>
                        {tk.mapsUrl && !tk.done && (
                          <div className="mt-1.5">
                            <MapsButton url={tk.mapsUrl} />
                          </div>
                        )}
                      </div>
                      {tk.time && (
                        <div className="font-(family-name:--f-display) text-[1.1rem]/[normal] font-semibold tabular-nums text-ink">
                          {tk.time}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {prnMeds.length > 0 && (
              <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
                <h2 className="mb-2.5 font-(family-name:--f-display) text-[1.15rem]/[1.2] font-semibold">
                  Remédios quando precisar
                </h2>
                {prnMeds.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 border-line py-2.5 not-first-of-type:border-t"
                  >
                    <div className="min-w-0 flex-1">
                      <b className="font-extrabold">{m.name}</b>
                      {m.dose && (
                        <span className="inline-block whitespace-nowrap rounded-full px-2.25 py-0.5 align-[2px] text-[.74rem] font-extrabold ml-1 bg-blue-soft text-blue-text">
                          {m.dose}
                        </span>
                      )}
                    </div>
                    <Link
                      className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                      href="/remedios"
                    >
                      Abrir
                    </Link>
                  </div>
                ))}
              </section>
            )}

            {upcomingVaccines.length > 0 && (
              <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
                <h2 className="mb-2.5 font-(family-name:--f-display) text-[1.15rem]/[1.2] font-semibold">
                  Próximas Vacinas
                </h2>
                {upcomingVaccines.slice(0, 5).map((u, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 border-line py-2.5 not-first-of-type:border-t"
                  >
                    <span className="min-w-18 whitespace-nowrap rounded-xl bg-blue-soft px-2.5 py-1.5 text-center font-(family-name:--f-display) text-[.95rem]/[normal] font-semibold text-blue-text">
                      <span className="sm:hidden">{fmtCompact(u.date)}</span>
                      <span className="hidden sm:inline">
                        {fmtShort(u.date)}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="font-extrabold line-clamp-2">{u.title}</b>
                      {u.sub && (
                        <div className="text-[.85rem] text-ink2 wrap-anywhere">
                          {u.sub}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-none items-center gap-2">
                      <MapsButton url={u.mapsUrl} iconOnly />
                      <Link
                        className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                        href={u.href}
                      >
                        Ver
                      </Link>
                    </div>
                  </div>
                ))}
                {upcomingVaccines.length > 5 && (
                  <div className="mt-2.5 text-center">
                    <button
                      type="button"
                      className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                      onClick={() => setUpcomingModal("vac")}
                    >
                      Ver mais ({upcomingVaccines.length})
                    </button>
                  </div>
                )}
              </section>
            )}

            {upcomingApts.length > 0 && (
              <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
                <h2 className="mb-2.5 font-(family-name:--f-display) text-[1.15rem]/[1.2] font-semibold">
                  Próximos Agendamentos
                </h2>
                {upcomingApts.slice(0, 5).map((u, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-3 border-line py-2.5 not-first-of-type:border-t"
                  >
                    <span className="min-w-18 whitespace-nowrap rounded-xl bg-blue-soft px-2.5 py-1.5 text-center font-(family-name:--f-display) text-[.95rem]/[normal] font-semibold text-blue-text">
                      <span className="sm:hidden">{fmtCompact(u.date)}</span>
                      <span className="hidden sm:inline">
                        {fmtShort(u.date)}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="font-extrabold line-clamp-2">{u.title}</b>
                      {u.sub && (
                        <div className="text-[.85rem] text-ink2 wrap-anywhere">
                          {u.sub}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-none items-center gap-2">
                      <MapsButton url={u.mapsUrl} iconOnly />
                      <Link
                        className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                        href={u.href}
                      >
                        Ver
                      </Link>
                    </div>
                  </div>
                ))}
                {upcomingApts.length > 5 && (
                  <div className="mt-2.5 text-center">
                    <button
                      type="button"
                      className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                      onClick={() => setUpcomingModal("apt")}
                    >
                      Ver mais ({upcomingApts.length})
                    </button>
                  </div>
                )}
              </section>
            )}

            {milestone &&
              (() => {
                const prevD =
                  milestone.m === 1
                    ? profile.birth
                    : addMonths(profile.birth, milestone.m - 1);
                const total = Math.max(1, diffDays(prevD, milestone.d));
                const done = Math.max(0, total - milestone.left);
                const pctM = Math.min(100, Math.round((done / total) * 100));
                return (
                  <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
                    <h2 className="mb-2.5 font-(family-name:--f-display) text-[1.15rem]/[1.2] font-semibold">
                      Próximo mesversário
                    </h2>
                    <div className="flex items-center justify-between gap-3 pt-0.5 pb-2.5">
                      <span className="min-w-14.5 whitespace-nowrap rounded-xl bg-blue-soft px-2.5 py-2 text-center font-(family-name:--f-display) text-[.95rem]/[normal] font-semibold text-blue-text">
                        {milestone.m}º mês
                      </span>
                      <div className="min-w-0 flex-1">
                        <b className="font-extrabold">
                          {milestone.m} {milestone.m === 1 ? "mês" : "meses"} de
                          vida em:
                        </b>
                        <div className="text-[.85rem] text-ink2 wrap-anywhere">
                          {fmtShort(milestone.d)} · {fmtDM(milestone.d)}
                        </div>
                      </div>
                      <span className="inline-block whitespace-nowrap rounded-full px-2.25 py-0.5 align-[2px] text-[.74rem] font-extrabold ml-1 bg-(--sun-soft) text-(--sun-ink)">
                        {milestone.left === 0
                          ? "É hoje!"
                          : milestone.left === 1
                            ? "Falta 1 dia"
                            : `Faltam ${milestone.left} dias`}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-bg2">
                      <i
                        className="block h-full rounded-full bg-(--mint) transition-[width] duration-400 ease-[ease]"
                        style={{ width: `${pctM}%` }}
                      />
                    </div>
                  </section>
                );
              })()}
          </>
        )}
      </main>

      {upcomingModal && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUpcomingModal(null);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label={
              upcomingModal === "vac"
                ? "Todas as próximas vacinas"
                : "Todos os próximos agendamentos"
            }
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-(family-name:--f-display) text-[1.3rem]/[1.2] font-semibold">
                {upcomingModal === "vac"
                  ? "Próximas vacinas"
                  : "Próximos agendamentos"}
              </h2>
              <button
                type="button"
                className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text active:scale-95 transition duration-300"
                onClick={() => setUpcomingModal(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
              {modalList.map((u, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3 border-line py-2.5 not-first-of-type:border-t"
                >
                  <span className="min-w-18 whitespace-nowrap rounded-xl bg-blue-soft px-2.5 py-1.5 text-center font-(family-name:--f-display) text-[.95rem]/[normal] font-semibold text-blue-text">
                    {fmtShort(u.date)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <b className="font-extrabold">{u.title}</b>
                    {u.sub && (
                      <div className="text-[.85rem] text-ink2 wrap-anywhere">
                        {u.sub}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-none items-center gap-2">
                    <MapsButton url={u.mapsUrl} iconOnly />
                    <Link
                      className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[.92rem] font-extrabold text-blue-text hover:bg-blue-soft active:scale-95 transition duration-300"
                      href={u.href}
                      onClick={() => setUpcomingModal(null)}
                    >
                      Ver
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
        <h2 className="mb-2.5 font-(family-name:--f-display) text-[1.15rem]/[1.2] font-semibold">
          Registrar agora
        </h2>
        <div className="flex flex-col gap-2.5 min-[600px]:flex-row">
          <Link
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-[18px] border-[1.5px] border-line bg-bg2 px-3.5 py-3 text-center text-inherit no-underline min-[600px]:min-h-23 min-[600px]:flex-1 hover:border-blue hover:bg-blue-soft active:scale-95 transition duration-300"
            href="/rotina"
          >
            <b className="font-extrabold">Amamentação</b>
            <small className="text-[.76rem]/[1.2] text-ink2">
              {lastOf("mamada") ? agoText(lastOf("mamada").t) : "Sem registro"}
            </small>
          </Link>
          <Link
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-[18px] border-[1.5px] border-line bg-bg2 px-3.5 py-3 text-center text-inherit no-underline min-[600px]:min-h-23 min-[600px]:flex-1 hover:border-blue hover:bg-blue-soft active:scale-95 transition duration-300"
            href="/rotina"
          >
            <b className="font-extrabold">Fralda</b>
            <small className="text-sm text-ink2">
              {lastOf("fralda") ? agoText(lastOf("fralda").t) : "Sem registro"}
            </small>
          </Link>
          <Link
            className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-[18px] border-[1.5px] border-line bg-bg2 px-3.5 py-3 text-center text-inherit no-underline min-[600px]:min-h-23 min-[600px]:flex-1 hover:border-blue hover:bg-blue-soft active:scale-95 transition duration-300"
            href="/rotina"
          >
            <b className="font-extrabold">Sono</b>
            <small className="text-sm text-ink2">
              {lastOf("sono") ? agoText(lastOf("sono").t) : "Sem registro"}
            </small>
          </Link>
        </div>
      </section>

      <p className="mt-4.5 text-center text-[.85rem] text-ink2 wrap-anywhere">
        Emergência: SAMU 192
        {profile.pediatrician
          ? ` · Pediatra: ${profile.pediatrician}${profile.pedPhone ? `, ${profile.pedPhone}` : ""}`
          : ""}
      </p>

      {toast && (
        <div
          className="pointer-events-none fixed bottom-[calc(84px+env(safe-area-inset-bottom,0px))] left-1/2 z-30 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-[14px] bg-ink px-4 py-2.5 text-center text-[.92rem] font-bold text-(--bg)"
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </>
  );
}
