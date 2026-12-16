"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

type Vaccine = {
  id: string;
  name: string;
  dose?: string;
  due: string;
  doneDate?: string | null;
  lot?: string;
  place?: string;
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
function addMonths(s: string, m: number) {
  const p = s.split("-").map(Number);
  const d = new Date(p[0], p[1] - 1 + m, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(p[2], last));
  return toISO(d);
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
function maskDate(val: string) {
  const d = val.replace(/\D/g, "").slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

const SUGGESTED_VACCINES: Array<{
  name: string;
  dose: string;
  months: number;
}> = [
  { name: "BCG", dose: "Dose única", months: 0 },
  { name: "Hepatite B", dose: "Ao nascer", months: 0 },
  { name: "Pentavalente", dose: "1ª dose", months: 2 },
  { name: "VIP (Poliomielite)", dose: "1ª dose", months: 2 },
  { name: "Pneumocócica 10", dose: "1ª dose", months: 2 },
  { name: "Rotavírus", dose: "1ª dose", months: 2 },
  { name: "Meningocócica C", dose: "1ª dose", months: 3 },
  { name: "Pentavalente", dose: "2ª dose", months: 4 },
  { name: "VIP (Poliomielite)", dose: "2ª dose", months: 4 },
  { name: "Pneumocócica 10", dose: "2ª dose", months: 4 },
  { name: "Rotavírus", dose: "2ª dose", months: 4 },
  { name: "Meningocócica C", dose: "2ª dose", months: 5 },
  { name: "Pentavalente", dose: "3ª dose", months: 6 },
  { name: "VIP (Poliomielite)", dose: "3ª dose", months: 6 },
  { name: "Febre Amarela", dose: "1ª dose", months: 9 },
  { name: "Tríplice Viral", dose: "1ª dose", months: 12 },
  { name: "Pneumocócica 10", dose: "Reforço", months: 12 },
  { name: "Meningocócica C", dose: "Reforço", months: 12 },
];

export default function VacinasPage() {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [birth, setBirth] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Edit/New modal
  const [editModal, setEditModal] = useState<{ open: boolean; id?: string }>({
    open: false,
  });
  const [fName, setFName] = useState("");
  const [fDose, setFDose] = useState("");
  const [fMonths, setFMonths] = useState("");
  const [fDueBr, setFDueBr] = useState("");
  const [fNotes, setFNotes] = useState("");

  // Done modal
  const [doneModal, setDoneModal] = useState<Vaccine | null>(null);
  const [dDateBr, setDDateBr] = useState("");
  const [dLot, setDLot] = useState("");
  const [dPlace, setDPlace] = useState("");
  const [dNotes, setDNotes] = useState("");

  // Confirm delete modal
  const [confirmDelete, setConfirmDelete] = useState<Vaccine | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadData() {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const json = await res.json();
        const list = Object.entries(json.vaccines || {}).map(
          ([id, v]: [string, any]) => ({ id, ...v }),
        );
        setVaccines(list);
        setBirth(json.profile?.main?.birth || "");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openNew() {
    setEditModal({ open: true });
    setFName("");
    setFDose("");
    setFMonths("");
    setFDueBr(isoToBr(todayISO()));
    setFNotes("");
  }

  function openEdit(v: Vaccine) {
    setEditModal({ open: true, id: v.id });
    setFName(v.name || "");
    setFDose(v.dose || "");
    setFMonths("");
    setFDueBr(isoToBr(v.due));
    setFNotes(v.notes || "");
  }

  function handleMonthsChange(val: string) {
    setFMonths(val);
    const m = Number(val);
    if (val !== "" && !Number.isNaN(m) && m >= 0 && birth) {
      const dueIso = m === 0 ? birth : addMonths(birth, m);
      setFDueBr(isoToBr(dueIso));
    }
  }

  async function saveVaccine(e: React.FormEvent) {
    e.preventDefault();
    const due = brToIso(fDueBr);
    if (!fName.trim() || !due) {
      showToast("Preencha o nome e uma data válida (DD/MM/AAAA)");
      return;
    }
    const id =
      editModal.id ||
      `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existing = vaccines.find((x) => x.id === id);
    const payload = {
      name: fName.trim(),
      dose: fDose.trim(),
      due,
      notes: fNotes.trim(),
      doneDate: existing?.doneDate || null,
      lot: existing?.lot || "",
      place: existing?.place || "",
    };
    const res = await fetch(`/api/data/vaccines/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditModal({ open: false });
      showToast(editModal.id ? "Vacina atualizada" : "Vacina adicionada");
      loadData();
    }
  }

  async function deleteVaccine(id: string) {
    const res = await fetch(`/api/data/vaccines/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEditModal({ open: false });
      setConfirmDelete(null);
      showToast("Vacina excluída");
      loadData();
    }
  }

  function openDone(v: Vaccine) {
    setDoneModal(v);
    setDDateBr(isoToBr(todayISO()));
    setDLot(v.lot || "");
    setDPlace(v.place || "");
    setDNotes(v.notes || "");
  }

  async function saveDone(e: React.FormEvent) {
    e.preventDefault();
    if (!doneModal) return;
    const doneDate = brToIso(dDateBr);
    if (!doneDate) {
      showToast("Use uma data válida (DD/MM/AAAA)");
      return;
    }
    const payload = {
      ...doneModal,
      doneDate,
      lot: dLot.trim(),
      place: dPlace.trim(),
      notes: dNotes.trim(),
    };
    const res = await fetch(`/api/data/vaccines/${doneModal.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setDoneModal(null);
      showToast("Vacina marcada como aplicada");
      loadData();
    }
  }

  async function reopenVaccine(v: Vaccine) {
    const res = await fetch(`/api/data/vaccines/${v.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...v, doneDate: null }),
    });
    if (res.ok) {
      showToast("Vacina reaberta");
      loadData();
    }
  }

  async function addSuggested() {
    const base = birth || todayISO();
    const existingKeys = new Set(
      vaccines.map(
        (v) => `${v.name.toLowerCase()}|${(v.dose || "").toLowerCase()}`,
      ),
    );
    let added = 0;
    for (const item of SUGGESTED_VACCINES) {
      const key = `${item.name.toLowerCase()}|${item.dose.toLowerCase()}`;
      if (existingKeys.has(key)) continue;
      const id = `vs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const due = item.months === 0 ? base : addMonths(base, item.months);
      await fetch(`/api/data/vaccines/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          dose: item.dose,
          due,
          notes: "",
        }),
      });
      added++;
    }
    showToast(
      added ? `${added} vacinas adicionadas` : "Calendário já está completo",
    );
    loadData();
  }

  const t = todayISO();
  const pend = vaccines
    .filter((v) => !v.doneDate)
    .sort((a, b) => a.due.localeCompare(b.due));
  const done = vaccines
    .filter((v) => v.doneDate)
    .sort((a, b) => (b.doneDate || "").localeCompare(a.doneDate || ""));
  const late = pend.filter((v) => v.due < t);
  const next = pend.filter((v) => v.due >= t);

  return (
    <>
      <main>
        <div className="page-h">
          <div>
            <h2>Vacinas</h2>
            <p className="sub">
              {done.length} {done.length === 1 ? "aplicada" : "aplicadas"} ·{" "}
              {pend.length} {pend.length === 1 ? "pendente" : "pendentes"}
            </p>
          </div>
          <div className="acts">
            <button
              type="button"
              className="btn primary small"
              onClick={openNew}
            >
              + Nova vacina
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card skel">Carregando vacinas…</div>
        ) : vaccines.length === 0 ? (
          <div className="card">
            <p>Nenhuma vacina cadastrada ainda.</p>
            <p className="sub" style={{ marginTop: 6 }}>
              Toque em “Calendário sugerido” para começar com as vacinas do
              primeiro ano, ou em “Nova vacina” para cadastrar uma por vez.
            </p>
          </div>
        ) : (
          <>
            {late.length > 0 && (
              <>
                <p className="grp">Atrasadas</p>
                {late.map((v) => (
                  <article key={v.id} className="item late">
                    <div className="item-h">
                      <div>
                        <h3>
                          {v.name}
                          {v.dose && <span className="pill">{v.dose}</span>}
                        </h3>
                        <p className="meta">
                          <b>Prevista para {fmtShort(v.due)}</b>
                        </p>
                        {v.notes && <p className="meta">{v.notes}</p>}
                      </div>
                      <div style={{ display: "flex", gap: 6, flex: "none" }}>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          aria-label={`Editar ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Pencil
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(v)}
                          aria-label={`Excluir ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Trash2
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                    <div className="item-f">
                      <button
                        type="button"
                        className="btn primary small"
                        onClick={() => openDone(v)}
                      >
                        Marcar aplicada
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}

            {next.length > 0 && (
              <>
                <p className="grp plain" style={{ color: "var(--blue-text)" }}>
                  Próximas
                </p>
                {next.map((v) => (
                  <article key={v.id} className="item">
                    <div className="item-h">
                      <div>
                        <h3>
                          {v.name}
                          {v.dose && <span className="pill">{v.dose}</span>}
                        </h3>
                        <p className="meta">
                          <b>Prevista para {fmtShort(v.due)}</b>
                        </p>
                        {v.notes && <p className="meta">{v.notes}</p>}
                      </div>
                      <div style={{ display: "flex", gap: 6, flex: "none" }}>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          aria-label={`Editar ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Pencil
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(v)}
                          aria-label={`Excluir ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Trash2
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                    <div className="item-f">
                      <button
                        type="button"
                        className="btn primary small"
                        onClick={() => openDone(v)}
                      >
                        Marcar aplicada
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}

            {done.length > 0 && (
              <>
                <p className="grp" style={{ color: "var(--mint-ink)" }}>
                  Já aplicadas
                </p>
                {done.map((v) => (
                  <article key={v.id} className="item done">
                    <div className="item-h">
                      <div>
                        <h3>
                          {v.name}
                          {v.dose && <span className="pill">{v.dose}</span>}
                        </h3>
                        <p className="meta">
                          <b>Aplicada em {fmtShort(v.doneDate || "")}</b>
                          {v.lot ? ` · lote ${v.lot}` : ""}
                          {v.place ? ` · ${v.place}` : ""}
                        </p>
                        {v.notes && <p className="meta">{v.notes}</p>}
                      </div>
                      <div style={{ display: "flex", gap: 6, flex: "none" }}>
                        <button
                          type="button"
                          onClick={() => openEdit(v)}
                          aria-label={`Editar ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Pencil
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(v)}
                          aria-label={`Excluir ${v.name}`}
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            border: "1px solid var(--line)",
                            background: "var(--blue-soft)",
                            color: "var(--blue-text)",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Trash2
                            className="h-4 w-4"
                            size={16}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                    <div className="item-f">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => reopenVaccine(v)}
                      >
                        Reabrir
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}
          </>
        )}
      </main>

      {editModal.open && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditModal({ open: false });
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label={editModal.id ? "Editar vacina" : "Nova vacina"}
          >
            <div className="sheet-h">
              <h2>{editModal.id ? "Editar vacina" : "Nova vacina"}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditModal({ open: false })}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveVaccine}>
              <label className="fld">
                <span className="lbl">Nome da vacina</span>
                <input
                  type="text"
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  placeholder="Ex: Pentavalente"
                  required
                />
              </label>
              <label className="fld">
                <span className="lbl">Dose</span>
                <input
                  type="text"
                  value={fDose}
                  onChange={(e) => setFDose(e.target.value)}
                  placeholder="Ex: 1ª dose"
                />
                <div className="chips" style={{ marginTop: 4 }}>
                  {[
                    "Dose única",
                    "1ª dose",
                    "2ª dose",
                    "3ª dose",
                    "Reforço",
                  ].map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`fchip${fDose === d ? " on" : ""}`}
                      style={{
                        minHeight: 32,
                        padding: "4px 10px",
                        fontSize: ".82rem",
                      }}
                      onClick={() => setFDose(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </label>
              <label className="fld">
                <span className="lbl">Com quantos meses (opcional)</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Ex: 2"
                  value={fMonths}
                  onChange={(e) => handleMonthsChange(e.target.value)}
                />
              </label>
              <label className="fld">
                <span className="lbl">Data prevista</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={fDueBr}
                  onChange={(e) => setFDueBr(maskDate(e.target.value))}
                  required
                />
                {!birth && (
                  <em>
                    Cadastre o nascimento na ficha para calcular pelos meses.
                  </em>
                )}
              </label>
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
                {editModal.id && (
                  <button
                    type="button"
                    className="btn danger"
                    onClick={() => deleteVaccine(editModal.id!)}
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

      {doneModal && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDoneModal(null);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Registrar aplicação"
          >
            <div className="sheet-h">
              <h2>Aplicar {doneModal.name}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDoneModal(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveDone}>
              <label className="fld">
                <span className="lbl">Data em que foi aplicada</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={dDateBr}
                  onChange={(e) => setDDateBr(maskDate(e.target.value))}
                  required
                />
              </label>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Lote (opcional)</span>
                  <input
                    type="text"
                    value={dLot}
                    onChange={(e) => setDLot(e.target.value)}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Local (opcional)</span>
                  <input
                    type="text"
                    value={dPlace}
                    onChange={(e) => setDPlace(e.target.value)}
                    placeholder="UBS / Clínica"
                  />
                </label>
              </div>
              <label className="fld">
                <span className="lbl">Observações</span>
                <textarea
                  rows={2}
                  value={dNotes}
                  onChange={(e) => setDNotes(e.target.value)}
                />
              </label>
              <div className="sheet-f">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setDoneModal(null)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn primary">
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar exclusão"
          >
            <div className="sheet-h">
              <h2>Tem certeza?</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmDelete(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="sheet-b">
              <p className="hint">
                Excluir a vacina &ldquo;{confirmDelete.name}&rdquo;?
              </p>
              <div className="sheet-f">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setConfirmDelete(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="btn danger fill"
                  onClick={() => deleteVaccine(confirmDelete.id)}
                >
                  Excluir
                </button>
              </div>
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
