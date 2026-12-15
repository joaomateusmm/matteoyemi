"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type StoreData = {
  profile: Record<string, any>;
  vaccines: Record<string, any>;
  appointments: Record<string, any>;
  meds: Record<string, any>;
  medlog: Record<string, any>;
  daylog: Record<string, any>;
  growth: Record<string, any>;
};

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
  const wd = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()];
  const mo = [
    "jan",
    "fev",
    "mar",
    "abr",
    "mai",
    "jun",
    "jul",
    "ago",
    "set",
    "out",
    "nov",
    "dez",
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
  const [upcomingModal, setUpcomingModal] = useState(false);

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
    const t = todayISO();
    const cur = data.medlog[t] || { doses: {} };
    const doses = { ...(cur.doses || {}) };
    const key = `${medId}|${time}`;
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
    if (!v.doneAt && v.due && v.due <= t) {
      tasks.push({
        kind: "vac",
        id: v.id,
        time: "",
        title: `Vacina: ${v.name}`,
        sub:
          v.due < t ? `Atrasada desde ${fmtDM(v.due)}` : "Prevista para hoje",
        done: false,
        late: v.due < t,
      });
    }
  });

  appointments.forEach((a) => {
    if (!a.doneAt && a.date && a.date <= t) {
      tasks.push({
        kind: "apt",
        id: a.id,
        time: a.time || "",
        title: a.title || "Compromisso",
        sub: a.date < t ? `Atrasado (${fmtDM(a.date)})` : a.place || "Hoje",
        done: false,
        late: a.date < t,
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

  // Upcoming (7 days for agenda, all future pending vaccines)
  const limApt = addDays(t, 7);
  const upcoming = [
    ...vaccines
      .filter((v) => !v.doneDate && !v.doneAt && v.due && v.due > t)
      .map((v) => ({
        date: v.due,
        title: `Vacina: ${v.name}${v.dose ? ` (${v.dose})` : ""}`,
        href: "/vacinas",
      })),
    ...appointments
      .filter(
        (a) =>
          !a.doneDate && !a.doneAt && a.date && a.date > t && a.date <= limApt,
      )
      .map((a) => ({
        date: a.date,
        title: a.title || "Compromisso",
        href: "/agenda",
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));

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
          <div className="card skel">Abrindo o diário do Matteo⬦</div>
        ) : (
          <>
            <section className="card sun">
              <div className="sun-head">
                <div>
                  <p className="eyebrow">Pra hoje</p>
                  <h2>{fmtShort(t)}</h2>
                </div>
                <div className="count">
                  {doneCount}/{tasks.length}
                  <small>feitos</small>
                </div>
              </div>
              <div className="bar">
                <i style={{ width: `${pct}%` }} />
              </div>
              {tasks.length === 0 ? (
                <p className="empty">Tudo tranquilo por aqui hoje.</p>
              ) : (
                <ul className="tasks">
                  {tasks.map((tk, i) => (
                    <li
                      key={`${tk.kind}-${tk.id}-${i}`}
                      className={`task${tk.done ? " done" : ""}${tk.late ? " late" : ""}`}
                    >
                      {tk.kind === "med" ? (
                        <button
                          type="button"
                          className="check"
                          onClick={() => toggleMedDose(tk.id, tk.time, tk.done)}
                          aria-label={
                            tk.done ? "Desmarcar" : "Marcar como feito"
                          }
                        >
                          {tk.done ? "�S" : ""}
                        </button>
                      ) : (
                        <Link
                          className="check"
                          href={tk.kind === "vac" ? "/vacinas" : "/agenda"}
                          aria-label="Abrir"
                        >
                          � 
                        </Link>
                      )}
                      <div className="t-main">
                        <div className="t-title">{tk.title}</div>
                        <div className="t-sub">{tk.sub}</div>
                      </div>
                      {tk.time && <div className="t-time">{tk.time}</div>}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card">
              <h2>Registrar agora</h2>
              <div className="quick">
                <Link className="q" href="/rotina">
                  <b>Amamentação</b>
                  <small>
                    {lastOf("mamada")
                      ? agoText(lastOf("mamada").t)
                      : "Sem registro"}
                  </small>
                </Link>
                <Link className="q" href="/rotina">
                  <b>Fralda</b>
                  <small>
                    {lastOf("fralda")
                      ? agoText(lastOf("fralda").t)
                      : "Sem registro"}
                  </small>
                </Link>
                <Link className="q" href="/rotina">
                  <b>Sono</b>
                  <small>
                    {lastOf("sono")
                      ? agoText(lastOf("sono").t)
                      : "Sem registro"}
                  </small>
                </Link>
              </div>
            </section>

            {prnMeds.length > 0 && (
              <section className="card">
                <h2>Remédios quando precisar</h2>
                {prnMeds.map((m) => (
                  <div key={m.id} className="row">
                    <div className="grow">
                      <b>{m.name}</b>
                      {m.dose && <span className="pill">{m.dose}</span>}
                    </div>
                    <Link className="btn small" href="/remedios">
                      Abrir
                    </Link>
                  </div>
                ))}
              </section>
            )}

            {upcoming.length > 0 && (
              <section className="card">
                <h2>Próximos dias</h2>
                {upcoming.slice(0, 5).map((u, i) => (
                  <div key={i} className="row">
                    <span className="datebox">{fmtShort(u.date)}</span>
                    <div className="grow">
                      <b>{u.title}</b>
                    </div>
                    <Link className="btn small" href={u.href}>
                      Ver
                    </Link>
                  </div>
                ))}
                {upcoming.length > 5 && (
                  <div style={{ marginTop: 10, textAlign: "center" }}>
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => setUpcomingModal(true)}
                    >
                      Ver mais ({upcoming.length})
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
                  <section className="card">
                    <h2>Próximo mesversário</h2>
                    <div
                      className="row"
                      style={{ borderTop: 0, paddingTop: 2, paddingBottom: 10 }}
                    >
                      <span
                        className="datebox"
                        style={{ minWidth: 58, padding: "8px 10px" }}
                      >
                        {milestone.m}º mês
                      </span>
                      <div className="grow">
                        <b>
                          {milestone.m} {milestone.m === 1 ? "mês" : "meses"} de
                          vida em:
                        </b>
                        <div className="t-sub">
                          {fmtShort(milestone.d)} · {fmtDM(milestone.d)}
                        </div>
                      </div>
                      <span className="pill sun">
                        {milestone.left === 0
                          ? "É hoje!"
                          : milestone.left === 1
                            ? "Falta 1 dia"
                            : `Faltam ${milestone.left} dias`}
                      </span>
                    </div>
                    <div
                      className="bar"
                      style={{ marginBottom: 0, background: "var(--bg2)" }}
                    >
                      <i style={{ width: `${pctM}%` }} />
                    </div>
                  </section>
                );
              })()}

            <p className="foot">
              Emergência: SAMU 192
              {profile.pediatrician
                ? ` · Pediatra: ${profile.pediatrician}${profile.pedPhone ? `, ${profile.pedPhone}` : ""}`
                : ""}
            </p>
          </>
        )}
      </main>

      {upcomingModal && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUpcomingModal(false);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Todos os próximos eventos"
          >
            <div className="sheet-h">
              <h2>Próximos dias</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setUpcomingModal(false)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="sheet-b">
              {upcoming.map((u, i) => (
                <div key={i} className="row">
                  <span className="datebox">{fmtShort(u.date)}</span>
                  <div className="grow">
                    <b>{u.title}</b>
                  </div>
                  <Link
                    className="btn small"
                    href={u.href}
                    onClick={() => setUpcomingModal(false)}
                  >
                    Ver
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast on" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
