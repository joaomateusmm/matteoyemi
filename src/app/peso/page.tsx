"use client";

import { useEffect, useState } from "react";

type GrowthEntry = {
  id: string;
  date: string;
  weight?: number | null;
  height?: number | null;
  head?: number | null;
  notes?: string;
};

const pad = (n: number) => (n < 10 ? "0" + n : "" + n);
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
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
function maskDate(val: string) {
  const d = val.replace(/\D/g, "").slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}
function fmtWeight(g?: number | null) {
  if (!g) return "—";
  return g >= 1000 ? `${(g / 1000).toFixed(2).replace(".", ",")} kg` : `${g} g`;
}

export default function PesoPage() {
  const [entries, setEntries] = useState<GrowthEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [fDateBr, setFDateBr] = useState("");
  const [fWeight, setFWeight] = useState("");
  const [fHeight, setFHeight] = useState("");
  const [fHead, setFHead] = useState("");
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
        const list = Object.entries(json.growth || {}).map(
          ([id, v]: [string, any]) => ({ id, ...v }),
        );
        list.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
        setEntries(list);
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
    setFDateBr(isoToBr(todayISO()));
    setFWeight("");
    setFHeight("");
    setFHead("");
    setFNotes("");
    setModalOpen(true);
  }

  function openEdit(g: GrowthEntry) {
    setEditId(g.id);
    setFDateBr(isoToBr(g.date));
    setFWeight(g.weight ? String(g.weight) : "");
    setFHeight(g.height ? String(g.height) : "");
    setFHead(g.head ? String(g.head) : "");
    setFNotes(g.notes || "");
    setModalOpen(true);
  }

  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    const date = brToIso(fDateBr);
    if (!date) {
      showToast("Use uma data válida (DD/MM/AAAA)");
      return;
    }
    const id =
      editId ||
      `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const payload = {
      date,
      weight: fWeight ? Number(fWeight) : null,
      height: fHeight ? Number(fHeight) : null,
      head: fHead ? Number(fHead) : null,
      notes: fNotes.trim(),
    };
    const res = await fetch(`/api/data/growth/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setModalOpen(false);
      showToast(editId ? "Medida atualizada" : "Medida registrada");
      loadData();
    }
  }

  async function deleteEntry() {
    if (!editId) return;
    const res = await fetch(`/api/data/growth/${editId}`, { method: "DELETE" });
    if (res.ok) {
      setModalOpen(false);
      showToast("Medida excluída");
      loadData();
    }
  }

  const withWeight = entries.filter((e) => e.weight && e.weight > 0);
  const latestWeight = withWeight[withWeight.length - 1];
  const latestHeight = [...entries]
    .reverse()
    .find((e) => e.height && e.height > 0);
  const latestHead = [...entries].reverse().find((e) => e.head && e.head > 0);

  // SVG chart geometry
  const W = 320;
  const H = 150;
  const PAD_L = 38;
  const PAD_R = 12;
  const PAD_T = 14;
  const PAD_B = 24;
  const weights = withWeight.map((e) => e.weight as number);
  const minW = weights.length ? Math.min(...weights) * 0.92 : 2000;
  const maxW = weights.length ? Math.max(...weights) * 1.06 : 5000;
  const spanW = Math.max(100, maxW - minW);

  const pts = withWeight.map((e, i) => {
    const x =
      withWeight.length === 1
        ? PAD_L + (W - PAD_L - PAD_R) / 2
        : PAD_L + (i / (withWeight.length - 1)) * (W - PAD_L - PAD_R);
    const y =
      PAD_T + (1 - ((e.weight as number) - minW) / spanW) * (H - PAD_T - PAD_B);
    return { x, y, e };
  });

  return (
    <>
      <main>
        <div className="page-h">
          <div>
            <h2>Medidas</h2>
            <p className="sub">Curva de crescimento</p>
          </div>
          <div className="acts">
            <button
              type="button"
              className="btn primary small"
              onClick={openNew}
            >
              + Nova medida
            </button>
          </div>
        </div>

        <div className="summary">
          <div className="sbox">
            <b>{latestWeight ? fmtWeight(latestWeight.weight) : "—"}</b>
            <span>Peso atual</span>
          </div>
          <div className="sbox">
            <b>{latestHeight ? `${latestHeight.height} cm` : "—"}</b>
            <span>Estatura</span>
          </div>
          <div className="sbox">
            <b>{latestHead ? `${latestHead.head} cm` : "—"}</b>
            <span>Per. cefálico</span>
          </div>
        </div>

        {loading ? (
          <div className="card skel">Carregando medidas…</div>
        ) : entries.length === 0 ? (
          <div className="card">
            <p>Nenhuma medida registrada ainda.</p>
            <p className="sub" style={{ marginTop: 6 }}>
              Toque em “Nova medida” para acompanhar o peso, a estatura e o
              perímetro cefálico.
            </p>
          </div>
        ) : (
          <>
            {withWeight.length > 0 && (
              <section className="card">
                <h2>Curva de peso</h2>
                <svg
                  className="chart"
                  viewBox={`0 0 ${W} ${H}`}
                  role="img"
                  aria-label="Curva de peso"
                >
                  {[0, 0.5, 1].map((r, idx) => {
                    const y = PAD_T + r * (H - PAD_T - PAD_B);
                    const val = maxW - r * spanW;
                    return (
                      <g key={idx}>
                        <line
                          className="gl"
                          x1={PAD_L}
                          y1={y}
                          x2={W - PAD_R}
                          y2={y}
                        />
                        <text className="gt" x={4} y={y + 3}>
                          {(val / 1000).toFixed(1)}kg
                        </text>
                      </g>
                    );
                  })}
                  {pts.length > 1 && (
                    <polyline
                      className="gp"
                      points={pts
                        .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                        .join(" ")}
                    />
                  )}
                  {pts.map((p) => (
                    <circle
                      key={p.e.id}
                      className="gd"
                      cx={p.x}
                      cy={p.y}
                      r={4}
                    />
                  ))}
                </svg>
              </section>
            )}

            {[...entries].reverse().map((g) => (
              <article key={g.id} className="item">
                <div className="item-h">
                  <div>
                    <h3>{fmtDM(g.date)}</h3>
                    <p className="meta">
                      {[
                        g.weight ? `Peso: ${fmtWeight(g.weight)}` : "",
                        g.height ? `Estatura: ${g.height} cm` : "",
                        g.head ? `PC: ${g.head} cm` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {g.notes && <p className="meta">{g.notes}</p>}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => openEdit(g)}
                    aria-label="Editar medida"
                  >
                    ✎
                  </button>
                </div>
              </article>
            ))}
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
            aria-label={editId ? "Editar medida" : "Nova medida"}
          >
            <div className="sheet-h">
              <h2>{editId ? "Editar medida" : "Nova medida"}</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveEntry}>
              <label className="fld">
                <span className="lbl">Data</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={fDateBr}
                  onChange={(e) => setFDateBr(maskDate(e.target.value))}
                  required
                />
              </label>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Peso (gramas)</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    placeholder="Ex: 4200"
                    value={fWeight}
                    onChange={(e) => setFWeight(e.target.value)}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Estatura (cm)</span>
                  <input
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    placeholder="Ex: 53.5"
                    value={fHeight}
                    onChange={(e) => setFHeight(e.target.value)}
                  />
                </label>
              </div>
              <label className="fld">
                <span className="lbl">Perímetro cefálico (cm)</span>
                <input
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  placeholder="Ex: 36.5"
                  value={fHead}
                  onChange={(e) => setFHead(e.target.value)}
                />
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
                {editId && (
                  <button
                    type="button"
                    className="btn danger"
                    onClick={deleteEntry}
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
