"use client";

import { useEffect, useState } from "react";
import DateField from "@/components/DateField";
import { Plus } from "lucide-react";

type Med = {
  id: string;
  name: string;
  dose?: string;
  mode: "daily" | "weekdays" | "interval" | "prn";
  times?: string[];
  weekdays?: number[];
  everyDays?: number;
  start?: string;
  end?: string;
  endedAt?: string | null;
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
function diffDays(a: string, b: string) {
  return Math.round((parseD(b).getTime() - parseD(a).getTime()) / 86400000);
}
function fmtDM(s?: string | null) {
  if (!s) return "";
  const p = s.split("-");
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : s;
}
function isoToBr(s?: string | null) {
  if (!s) return "";
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
}
function brToIso(s: string) {
  if (!s) return "";
  const m = s.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "";
  const d = +m[1],
    mo = +m[2],
    y = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d)
    return "";
  return `${m[3]}-${m[2]}-${m[1]}`;
}
function medSlots(m: Med, date: string): string[] {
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

const WD = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function RemediosPage() {
  const [meds, setMeds] = useState<Med[]>([]);
  const [medlog, setMedlog] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Edit/New modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [fName, setFName] = useState("");
  const [fDose, setFDose] = useState("");
  const [fMode, setFMode] = useState<"daily" | "weekdays" | "interval" | "prn">(
    "daily",
  );
  const [fTimes, setFTimes] = useState<string[]>(["08:00"]);
  const [fWeekdays, setFWeekdays] = useState<number[]>([1, 3, 5]);
  const [fEvery, setFEvery] = useState("2");
  const [fStartBr, setFStartBr] = useState("");
  const [fEndBr, setFEndBr] = useState("");
  const [fNotes, setFNotes] = useState("");

  // History modal
  const [histMed, setHistMed] = useState<Med | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadData() {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const json = await res.json();
        setMeds(
          Object.entries(json.meds || {}).map(([id, v]: [string, any]) => ({
            id,
            ...v,
          })),
        );
        setMedlog(json.medlog || {});
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openNew() {
    setEditId(undefined);
    setFName("");
    setFDose("");
    setFMode("daily");
    setFTimes(["08:00"]);
    setFWeekdays([1, 3, 5]);
    setFEvery("2");
    setFStartBr(isoToBr(todayISO()));
    setFEndBr("");
    setFNotes("");
    setModalOpen(true);
  }

  function openEdit(m: Med) {
    setEditId(m.id);
    setFName(m.name || "");
    setFDose(m.dose || "");
    setFMode(m.mode || "daily");
    setFTimes(m.times && m.times.length ? m.times : ["08:00"]);
    setFWeekdays(m.weekdays || [1, 3, 5]);
    setFEvery(String(m.everyDays || 2));
    setFStartBr(isoToBr(m.start || todayISO()));
    setFEndBr(isoToBr(m.end));
    setFNotes(m.notes || "");
    setModalOpen(true);
  }

  async function saveMed(e: React.FormEvent) {
    e.preventDefault();
    if (!fName.trim()) {
      showToast("Informe o nome do remédio");
      return;
    }
    const start = fMode === "prn" ? todayISO() : brToIso(fStartBr);
    if (fMode !== "prn" && !start) {
      showToast("Data de início inválida (DD/MM/AAAA)");
      return;
    }
    const end = fEndBr ? brToIso(fEndBr) : "";
    if (fEndBr && !end) {
      showToast("Data de término inválida (DD/MM/AAAA)");
      return;
    }
    const id =
      editId ||
      `m_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existing = meds.find((x) => x.id === id);
    const payload = {
      name: fName.trim(),
      dose: fDose.trim(),
      mode: fMode,
      times: fMode === "prn" ? [] : fTimes.filter(Boolean),
      weekdays: fMode === "weekdays" ? fWeekdays : [],
      everyDays: fMode === "interval" ? Math.max(1, Number(fEvery) || 1) : 1,
      start,
      end: end || null,
      endedAt: existing?.endedAt || null,
      notes: fNotes.trim(),
    };
    const res = await fetch(`/api/data/meds/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setModalOpen(false);
      showToast(editId ? "Remédio atualizado" : "Remédio adicionado");
      loadData();
    }
  }

  async function toggleDose(medId: string, time: string) {
    const t = todayISO();
    const cur = medlog[t] || { doses: {} };
    const doses = { ...(cur.doses || {}) };
    const key = `${medId}|${time}`;
    const wasDone = !!doses[key];
    if (wasDone) delete doses[key];
    else doses[key] = { at: Date.now() };
    await fetch(`/api/data/medlog/${t}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doses }),
    });
    setMedlog((prev) => ({ ...prev, [t]: { doses } }));
    showToast(wasDone ? "Dose desmarcada" : "Dose registrada");
  }

  async function deactivateMed(m: Med) {
    const res = await fetch(`/api/data/meds/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...m, endedAt: todayISO() }),
    });
    if (res.ok) {
      showToast("Remédio desativado");
      loadData();
    }
  }

  async function reactivateMed(m: Med) {
    const res = await fetch(`/api/data/meds/${m.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...m, endedAt: null }),
    });
    if (res.ok) {
      showToast("Tratamento reativado");
      loadData();
    }
  }

  async function deleteMed(m: Med) {
    const res = await fetch(`/api/data/meds/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Remédio excluído");
      loadData();
    }
  }

  const t = todayISO();
  const active = meds.filter((m) => !m.endedAt);
  const ended = meds.filter((m) => !!m.endedAt);
  const todayDoses = medlog[t]?.doses || {};

  return (
    <>
      <main>
        <div className="page-h">
          <div>
            <h2>Remédios</h2>
            <p className="sub">
              {active.length} {active.length === 1 ? "ativo" : "ativos"}
              {ended.length
                ? ` · ${ended.length} encerrado${ended.length === 1 ? "" : "s"}`
                : ""}
            </p>
          </div>
          <div className="acts">
            <button
              type="button"
              className="flex items-center justify-center gap-2 font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-lg hover:scale-[1.02] px-3 py-1.5 text-sm shadow-md bg-sky-700 hover:bg-sky-800 duration-300 text-blue-ink"
              onClick={openNew}
            >
              <Plus className="w-4 h-4" /> Novo Remédio
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card skel">Carregando remédios…</div>
        ) : meds.length === 0 ? (
          <div className="card">
            <p>Nenhum remédio cadastrado.</p>
            <p className="sub" style={{ marginTop: 6 }}>
              Cadastre o nome, a dose e os horários. Os remédios do dia aparecem
              na tela inicial na hora certa.
            </p>
          </div>
        ) : (
          <>
            {active.map((m) => {
              const slots = medSlots(m, t);
              return (
                <article key={m.id} className="item">
                  <div className="item-h">
                    <div>
                      <h3>
                        {m.name}
                        {m.dose && <span className="pill">{m.dose}</span>}
                      </h3>
                      <p className="meta">
                        {m.mode === "prn"
                          ? "Só quando necessário"
                          : m.mode === "weekdays"
                            ? `${(m.weekdays || []).map((d) => WD[d]).join(", ")} · ${(m.times || []).join(", ")}`
                            : m.mode === "interval"
                              ? `A cada ${m.everyDays || 1} dias · ${(m.times || []).join(", ")}`
                              : `Todos os dias · ${(m.times || []).join(", ")}`}
                      </p>
                      {m.notes && <p className="meta">{m.notes}</p>}
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEdit(m)}
                      aria-label={`Editar ${m.name}`}
                    >
                      ✎
                    </button>
                  </div>

                  <div className="item-f" style={{ alignItems: "center" }}>
                    {slots.map((time) => {
                      const on = !!todayDoses[`${m.id}|${time}`];
                      return (
                        <button
                          key={time}
                          type="button"
                          className={`dose${on ? " on" : ""}`}
                          style={{ minHeight: 38 }}
                          onClick={() => toggleDose(m.id, time)}
                        >
                          {on ? "✓ " : ""}
                          {time}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => setHistMed(m)}
                    >
                      Histórico
                    </button>
                    <button
                      type="button"
                      className="btn primary small"
                      onClick={() => deactivateMed(m)}
                    >
                      Desativar
                    </button>
                  </div>
                </article>
              );
            })}

            {ended.length > 0 && (
              <>
                <p className="grp" style={{ color: "var(--ink2)" }}>
                  Tratamentos encerrados
                </p>
                {ended.map((m) => (
                  <article key={m.id} className="item">
                    <div className="item-h">
                      <div>
                        <h3>
                          {m.name}
                          {m.dose && <span className="pill">{m.dose}</span>}
                        </h3>
                        <p className="meta">
                          {fmtDM(m.start)} até {fmtDM(m.endedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="item-f">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => setHistMed(m)}
                      >
                        Histórico
                      </button>
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => reactivateMed(m)}
                      >
                        Reativar
                      </button>
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => deleteMed(m)}
                      >
                        Excluir
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}
          </>
        )}
      </main>

      {modalOpen && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={editId ? "Editar remédio" : "Novo remédio"}
          >
            <div className="sheet-h">
              <h2>{editId ? "Editar remédio" : "Novo remédio"}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveMed}>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Nome</span>
                  <input
                    type="text"
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder="Ex: Vitamina D"
                    required
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Dose</span>
                  <input
                    type="text"
                    value={fDose}
                    onChange={(e) => setFDose(e.target.value)}
                    placeholder="Ex: 2 gotas"
                  />
                </label>
              </div>
              <div className="fld">
                <span className="lbl">Frequência</span>
                <div className="chips">
                  {(
                    [
                      ["daily", "Todos os dias"],
                      ["weekdays", "Dias da semana"],
                      ["interval", "A cada X dias"],
                      ["prn", "Quando precisar"],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      className={`fchip${fMode === val ? " on" : ""}`}
                      onClick={() => setFMode(val)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {fMode === "weekdays" && (
                <div className="fld">
                  <span className="lbl">Dias</span>
                  <div className="chips">
                    {WD.map((d, idx) => {
                      const on = fWeekdays.includes(idx);
                      return (
                        <button
                          key={d}
                          type="button"
                          className={`fchip${on ? " on" : ""}`}
                          onClick={() =>
                            setFWeekdays((prev) =>
                              on
                                ? prev.filter((x) => x !== idx)
                                : [...prev, idx],
                            )
                          }
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {fMode === "interval" && (
                <label className="fld">
                  <span className="lbl">A cada quantos dias?</span>
                  <input
                    type="number"
                    min={1}
                    value={fEvery}
                    onChange={(e) => setFEvery(e.target.value)}
                  />
                </label>
              )}

              {fMode !== "prn" && (
                <>
                  <div className="fld">
                    <span className="lbl">Horários</span>
                    {fTimes.map((tm, idx) => (
                      <div key={idx} className="trow">
                        <input
                          type="time"
                          className="inp"
                          value={tm}
                          onChange={(e) =>
                            setFTimes((prev) =>
                              prev.map((x, i) =>
                                i === idx ? e.target.value : x,
                              ),
                            )
                          }
                        />
                        {fTimes.length > 1 && (
                          <button
                            type="button"
                            className="btn small danger"
                            onClick={() =>
                              setFTimes((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn small"
                      onClick={() => setFTimes((prev) => [...prev, "20:00"])}
                    >
                      + Horário
                    </button>
                  </div>
                  <div className="two">
                    <DateField
                      label="Começa em"
                      value={fStartBr}
                      onChange={setFStartBr}
                      required
                    />
                    <DateField
                      label="Termina em (opcional)"
                      value={fEndBr}
                      onChange={setFEndBr}
                    />
                  </div>
                </>
              )}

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
                <button
                  type="button"
                  className="btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn primary">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {histMed && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setHistMed(null);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Histórico"
          >
            <div className="sheet-h">
              <h2>Histórico · {histMed.name}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setHistMed(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="sheet-b">
              <ul className="hist">
                {Array.from({ length: 7 }).map((_, i) => {
                  const d = addDays(todayISO(), -i);
                  const slots = medSlots(histMed, d);
                  const doses = medlog[d]?.doses || {};
                  const taken = slots.filter(
                    (s) => doses[`${histMed.id}|${s}`],
                  );
                  return (
                    <li key={d}>
                      <span>{fmtDM(d)}</span>
                      <span
                        className={
                          taken.length === slots.length && slots.length > 0
                            ? "ok"
                            : ""
                        }
                      >
                        {slots.length
                          ? `${taken.length}/${slots.length} doses`
                          : "—"}
                      </span>
                    </li>
                  );
                })}
              </ul>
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
