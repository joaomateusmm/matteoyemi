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
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[1.6rem]/[1.1] font-semibold">
              Medidas
            </h2>
            <p className="text-[0.9rem] text-ink2">Curva de crescimento</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-[14px] px-3 py-1.5 text-[0.92rem] border-blue bg-blue text-blue-ink"
              onClick={openNew}
            >
              + Nova medida
            </button>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          <div className="flex-[1_1_90px] rounded-2xl border border-line bg-surface px-3 py-2.5">
            <b className="block font-display text-[1.4rem]/[1.1] font-semibold tabular-nums">
              {latestWeight ? fmtWeight(latestWeight.weight) : "—"}
            </b>
            <span className="text-[0.8rem] font-bold text-ink2">
              Peso atual
            </span>
          </div>
          <div className="flex-[1_1_90px] rounded-2xl border border-line bg-surface px-3 py-2.5">
            <b className="block font-display text-[1.4rem]/[1.1] font-semibold tabular-nums">
              {latestHeight ? `${latestHeight.height} cm` : "—"}
            </b>
            <span className="text-[0.8rem] font-bold text-ink2">Estatura</span>
          </div>
          <div className="flex-[1_1_90px] rounded-2xl border border-line bg-surface px-3 py-2.5">
            <b className="block font-display text-[1.4rem]/[1.1] font-semibold tabular-nums">
              {latestHead ? `${latestHead.head} cm` : "—"}
            </b>
            <span className="text-[0.8rem] font-bold text-ink2">
              Per. cefálico
            </span>
          </div>
        </div>

        {loading ? (
          <div className="mb-3.5 rounded-[22px] border border-line bg-surface px-4 py-10 text-center text-ink2 shadow-[0_8px_22px_-16px_var(--shadow)]">
            Carregando medidas…
          </div>
        ) : entries.length === 0 ? (
          <div className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
            <p>Nenhuma medida registrada ainda.</p>
            <p className="mt-1.5 text-[0.9rem] text-ink2">
              Toque em “Nova medida” para acompanhar o peso, a estatura e o
              perímetro cefálico.
            </p>
          </div>
        ) : (
          <>
            {withWeight.length > 0 && (
              <section className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
                <h2 className="mb-2.5 font-display text-[1.15rem]/[1.2] font-semibold">
                  Curva de peso
                </h2>
                <svg
                  className="block h-auto w-full"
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
                          className="fill-none stroke-line stroke-1"
                          x1={PAD_L}
                          y1={y}
                          x2={W - PAD_R}
                          y2={y}
                        />
                        <text
                          className="fill-ink2 font-(family-name:--f-body) text-[10.5px] font-semibold"
                          x={4}
                          y={y + 3}
                        >
                          {(val / 1000).toFixed(1)}kg
                        </text>
                      </g>
                    );
                  })}
                  {pts.length > 1 && (
                    <polyline
                      className="fill-none stroke-blue stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]"
                      points={pts
                        .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                        .join(" ")}
                    />
                  )}
                  {pts.map((p) => (
                    <circle
                      key={p.e.id}
                      className="fill-blue stroke-surface stroke-2"
                      cx={p.x}
                      cy={p.y}
                      r={4}
                    />
                  ))}
                </svg>
              </section>
            )}

            {[...entries].reverse().map((g) => (
              <article
                key={g.id}
                className="mb-2.5 rounded-[20px] border border-line bg-surface p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-[1.05rem] font-extrabold wrap-anywhere">
                      {fmtDM(g.date)}
                    </h3>
                    <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                      {[
                        g.weight ? `Peso: ${fmtWeight(g.weight)}` : "",
                        g.height ? `Estatura: ${g.height} cm` : "",
                        g.head ? `PC: ${g.head} cm` : "",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {g.notes && (
                      <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                        {g.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="grid size-11 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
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
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label={editId ? "Editar medida" : "Nova medida"}
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-display text-[1.3rem]/[1.2] font-semibold">
                {editId ? "Editar medida" : "Nova medida"}
              </h2>
              <button
                type="button"
                className="grid size-11 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
                onClick={() => setModalOpen(false)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form
              className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
              onSubmit={saveEntry}
            >
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Data
                </span>
                <input
                  className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={fDateBr}
                  onChange={(e) => setFDateBr(maskDate(e.target.value))}
                  required
                />
              </label>
              <div className="grid grid-cols-[1fr_1fr] gap-2.5 *:min-w-0">
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Peso (gramas)
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="number"
                    inputMode="numeric"
                    placeholder="Ex: 4200"
                    value={fWeight}
                    onChange={(e) => setFWeight(e.target.value)}
                  />
                </label>
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Estatura (cm)
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="number"
                    step="0.1"
                    inputMode="decimal"
                    placeholder="Ex: 53.5"
                    value={fHeight}
                    onChange={(e) => setFHeight(e.target.value)}
                  />
                </label>
              </div>
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Perímetro cefálico (cm)
                </span>
                <input
                  className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  placeholder="Ex: 36.5"
                  value={fHead}
                  onChange={(e) => setFHead(e.target.value)}
                />
              </label>
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Observações
                </span>
                <textarea
                  className="min-h-17.5 w-full resize-y rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  rows={2}
                  value={fNotes}
                  onChange={(e) => setFNotes(e.target.value)}
                  placeholder="Opcional"
                />
              </label>
              <div className="mt-2 flex flex-wrap justify-end gap-2.5">
                {editId && (
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-rose bg-transparent text-rose-ink"
                    onClick={deleteEntry}
                  >
                    Excluir
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-blue bg-blue text-blue-ink flex-[1_1_140px]"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="pointer-events-none fixed bottom-[calc(84px+env(safe-area-inset-bottom,0px))] left-1/2 z-30 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-[14px] bg-ink px-4 py-2.5 text-center text-[0.92rem] font-bold text-(--bg) opacity-100 transition-[opacity,translate] duration-200 ease-[ease]"
          role="status"
          aria-live="polite"
        >
          {toast}
        </div>
      )}
    </>
  );
}
