"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

type DayEvent = {
  id: string;
  type: "mamada" | "fralda" | "sono";
  t: number;
  end?: number | null;
  sub?: string;
  ml?: number | null;
  notes?: string;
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
function fmtShort(s: string) {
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
function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function toLocalInput(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function durText(ms: number) {
  const m = Math.max(0, Math.round(ms / 60000));
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? `${h}h${r ? pad(r) : ""}` : `${m}min`;
}

const MAM_OPTS = [
  ["esq", "Peito esquerdo"],
  ["dir", "Peito direito"],
  ["mamadeira", "Mamadeira"],
] as const;

const FRA_OPTS = [
  ["xixi", "Xixi"],
  ["coco", "Cocô"],
  ["ambos", "Xixi e cocô"],
] as const;

const LABEL: Record<string, string> = {
  mamada: "Amamentação",
  fralda: "Fralda",
  sono: "Sono",
};

export default function RotinaPage() {
  const [daylog, setDaylog] = useState<Record<string, any>>({});
  const [day, setDay] = useState(todayISO());
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Event modal
  const [modal, setModal] = useState<{
    open: boolean;
    type: "mamada" | "fralda" | "sono";
    id?: string;
  }>({
    open: false,
    type: "mamada",
  });
  const [fSub, setFSub] = useState("");
  const [fMl, setFMl] = useState("");
  const [fWhen, setFWhen] = useState("");
  const [fDurHours, setFDurHours] = useState("");
  const [fDurMins, setFDurMins] = useState("");
  const [fNotes, setFNotes] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadData() {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const json = await res.json();
        setDaylog(json.daylog || {});
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openNew(type: "mamada" | "fralda" | "sono") {
    const now = Date.now();
    setModal({ open: true, type });
    setFSub(type === "mamada" ? "esq" : type === "fralda" ? "xixi" : "");
    setFMl("");
    setFWhen(toLocalInput(now));
    setFDurHours("");
    setFDurMins("");
    setFNotes("");
  }

  function openEdit(ev: DayEvent) {
    setModal({ open: true, type: ev.type, id: ev.id });
    setFSub(ev.sub || "");
    setFMl(ev.ml ? String(ev.ml) : "");
    setFWhen(toLocalInput(ev.t));
    if (ev.end && ev.end > ev.t) {
      const totalMins = Math.round((ev.end - ev.t) / 60000);
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      setFDurHours(h ? String(h) : "");
      setFDurMins(m ? String(m) : "");
    } else {
      setFDurHours("");
      setFDurMins("");
    }
    setFNotes(ev.notes || "");
  }

  async function saveEvent(e: React.FormEvent) {
    e.preventDefault();
    const tMs = new Date(fWhen).getTime();
    if (Number.isNaN(tMs)) {
      showToast("Horário inválido");
      return;
    }
    const totalMins = (Number(fDurHours) || 0) * 60 + (Number(fDurMins) || 0);
    const endMs = totalMins > 0 ? tMs + totalMins * 60000 : null;
    const targetDay = toISO(new Date(tMs));
    const id =
      modal.id ||
      `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const evObj: Omit<DayEvent, "id"> = {
      type: modal.type,
      t: tMs,
      end: endMs,
      sub: fSub || undefined,
      ml: modal.type === "mamada" && fMl ? Number(fMl) : null,
      notes: fNotes.trim(),
    };

    const curEvents = { ...(daylog[targetDay]?.events || {}) };
    curEvents[id] = evObj;

    const res = await fetch(`/api/data/daylog/${targetDay}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events: curEvents }),
    });
    if (res.ok) {
      setModal({ ...modal, open: false });
      setDay(targetDay);
      showToast(modal.id ? "Registro atualizado" : "Registro salvo");
      loadData();
    }
  }

  async function deleteEvent() {
    if (!modal.id) return;
    const curEvents = { ...(daylog[day]?.events || {}) };
    delete curEvents[modal.id];
    const res = await fetch(`/api/data/daylog/${day}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events: curEvents }),
    });
    if (res.ok) {
      setModal({ ...modal, open: false });
      showToast("Registro excluído");
      loadData();
    }
  }

  const events: DayEvent[] = Object.entries(daylog[day]?.events || {})
    .map(([id, v]: [string, any]) => ({ id, ...v }))
    .filter((e) => e && e.t)
    .sort((a, b) => b.t - a.t);

  const mamCount = events.filter((e) => e.type === "mamada").length;
  const fraCount = events.filter((e) => e.type === "fralda").length;
  const sonoMs = events
    .filter((e) => e.type === "sono" && e.end && e.end > e.t)
    .reduce((acc, e) => acc + ((e.end || 0) - e.t), 0);

  return (
    <>
      <main>
        <div className="page-h">
          <div>
            <h2>Rotina</h2>
            <p className="sub">Amamentação, fraldas e sono</p>
          </div>
          <div className="acts">
            <button
              type="button"
              className="flex items-center justify-center gap-2 font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-lg hover:scale-[1.02] px-3 py-1.5 text-sm shadow-md bg-neutral-50 hover:bg-sky-50 border border-sky-700 duration-300"
              onClick={() => openNew("mamada")}
            >
              <Plus className="w-4 h-4" /> Amamentação
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-lg hover:scale-[1.02] px-3 py-1.5 text-sm shadow-md bg-neutral-50 hover:bg-sky-50 border border-sky-700 duration-300"
              onClick={() => openNew("fralda")}
            >
              <Plus className="w-4 h-4" /> Fralda
            </button>
            <button
              type="button"
              className="flex items-center justify-center gap-2 font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-lg hover:scale-[1.02] px-3 py-1.5 text-sm shadow-md bg-sky-700 hover:bg-sky-800 duration-300 text-blue-ink"
              onClick={() => openNew("sono")}
            >
              <Plus className="w-4 h-4" /> Sono
            </button>
          </div>
        </div>

        <div className="daynav">
          <button
            type="button"
            className="btn small"
            onClick={() => setDay(addDays(day, -1))}
          >
            ◀
          </button>
          <strong>{fmtShort(day)}</strong>
          <button
            type="button"
            className="btn small"
            onClick={() => setDay(addDays(day, 1))}
            disabled={day >= todayISO()}
          >
            ▶
          </button>
        </div>

        <div className="summary">
          <div className="sbox">
            <b>{mamCount}</b>
            <span>Amamentações</span>
          </div>
          <div className="sbox">
            <b>{fraCount}</b>
            <span>Fraldas</span>
          </div>
          <div className="sbox">
            <b>{sonoMs ? durText(sonoMs) : "0min"}</b>
            <span>Sono</span>
          </div>
        </div>

        {loading ? (
          <div className="card skel">Carregando rotina…</div>
        ) : events.length === 0 ? (
          <div className="card">
            <p className="sub">Nenhum registro neste dia.</p>
          </div>
        ) : (
          <div className="tl">
            {events.map((ev) => {
              let detail = "";
              if (ev.type === "mamada") {
                const found = MAM_OPTS.find((o) => o[0] === ev.sub);
                detail = found ? found[1] : "";
                if (ev.ml) detail += `${detail ? " · " : ""}${ev.ml} ml`;
                if (ev.end && ev.end > ev.t)
                  detail += `${detail ? " · " : ""}${durText(ev.end - ev.t)}`;
              } else if (ev.type === "fralda") {
                const found = FRA_OPTS.find((o) => o[0] === ev.sub);
                detail = found ? found[1] : "";
                if (ev.end && ev.end > ev.t)
                  detail += `${detail ? " · " : ""}${durText(ev.end - ev.t)}`;
              } else if (ev.type === "sono") {
                detail = ev.end
                  ? `Acordou ${fmtTime(ev.end)} (${durText(ev.end - ev.t)})`
                  : "Dormindo agora";
              }
              return (
                <button
                  key={ev.id}
                  type="button"
                  className="ev"
                  onClick={() => openEdit(ev)}
                >
                  <span className="ti">{fmtTime(ev.t)}</span>
                  <div className="t-main">
                    <div className="t-title">{LABEL[ev.type]}</div>
                    {(detail || ev.notes) && (
                      <div className="t-sub">
                        {[detail, ev.notes].filter(Boolean).join(" · ")}
                      </div>
                    )}
                  </div>
                  <span className="sub">✎</span>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {modal.open && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget)
              setModal({ ...modal, open: false });
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={LABEL[modal.type]}
          >
            <div className="sheet-h">
              <h2>
                {modal.id ? "Editar " : "Registrar "}
                {LABEL[modal.type].toLowerCase()}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModal({ ...modal, open: false })}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveEvent}>
              {modal.type === "mamada" && (
                <>
                  <div className="fld">
                    <span className="lbl">Tipo</span>
                    <div className="chips">
                      {MAM_OPTS.map(([val, label]) => (
                        <button
                          key={val}
                          type="button"
                          className={`fchip${fSub === val ? " on" : ""}`}
                          onClick={() => setFSub(val)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {fSub === "mamadeira" && (
                    <label className="fld">
                      <span className="lbl">Quantidade (ml, opcional)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={fMl}
                        onChange={(e) => setFMl(e.target.value)}
                      />
                    </label>
                  )}
                </>
              )}

              {modal.type === "fralda" && (
                <div className="fld">
                  <span className="lbl">O que tinha</span>
                  <div className="chips">
                    {FRA_OPTS.map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        className={`fchip${fSub === val ? " on" : ""}`}
                        onClick={() => setFSub(val)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <label className="fld">
                <span className="lbl">
                  {modal.type === "sono" ? "Dormiu às" : "Quando"}
                </span>
                <input
                  type="datetime-local"
                  value={fWhen}
                  onChange={(e) => setFWhen(e.target.value)}
                  required
                />
              </label>

              <div className="two">
                <label className="fld">
                  <span className="lbl">Duração — Horas (opcional)</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="0"
                    value={fDurHours}
                    onChange={(e) => setFDurHours(e.target.value)}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Minutos (opcional)</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    inputMode="numeric"
                    placeholder="0"
                    value={fDurMins}
                    onChange={(e) => setFDurMins(e.target.value)}
                  />
                </label>
              </div>

              <label className="fld">
                <span className="lbl">Observações</span>
                <textarea
                  rows={2}
                  value={fNotes}
                  onChange={(e) => setFNotes(e.target.value)}
                  placeholder="Opcional"
                />
              </label>

              <div className="sheet-f">
                {modal.id && (
                  <button
                    type="button"
                    className="btn danger"
                    onClick={deleteEvent}
                  >
                    Excluir
                  </button>
                )}
                <button type="submit" className="btn primary">
                  Salvar
                </button>
              </div>
            </form>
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
