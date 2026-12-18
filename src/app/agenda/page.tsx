"use client";

import { useEffect, useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import DateField from "@/components/DateField";

type Appointment = {
  id: string;
  kind?: "consulta" | "exame" | "evento";
  title: string;
  date: string;
  time?: string;
  place?: string;
  mapsUrl?: string;
  doctor?: string;
  notes?: string;
  doneDate?: string | null;
  summary?: string;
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

const KIND_LABELS: Record<string, string> = {
  consulta: "Consulta",
  exame: "Exame",
  evento: "Evento",
};

const SUGGESTED_AGENDA: Array<{
  title: string;
  kind: "consulta" | "exame";
  days?: number;
  months?: number;
}> = [
  { title: "Teste do Pezinho", kind: "exame", days: 3 },
  { title: "Teste da Orelhinha", kind: "exame", days: 7 },
  { title: "Teste do Olhinho", kind: "exame", days: 7 },
  { title: "1ª Consulta Pediatra (15 dias)", kind: "consulta", days: 15 },
  { title: "Consulta Pediatra (1 mês)", kind: "consulta", months: 1 },
  { title: "Consulta Pediatra (2 meses)", kind: "consulta", months: 2 },
  { title: "Consulta Pediatra (4 meses)", kind: "consulta", months: 4 },
  { title: "Consulta Pediatra (6 meses)", kind: "consulta", months: 6 },
  { title: "Consulta Pediatra (9 meses)", kind: "consulta", months: 9 },
  { title: "Consulta Pediatra (12 meses)", kind: "consulta", months: 12 },
];

export default function AgendaPage() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [birth, setBirth] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Edit/New modal
  const [editModal, setEditModal] = useState<{ open: boolean; id?: string }>({
    open: false,
  });
  const [fKind, setFKind] = useState<"consulta" | "exame" | "evento">(
    "consulta",
  );
  const [fTitle, setFTitle] = useState("");
  const [fDateBr, setFDateBr] = useState("");
  const [fTime, setFTime] = useState("");
  const [fPlace, setFPlace] = useState("");
  const [fMaps, setFMaps] = useState("");
  const [fDoctor, setFDoctor] = useState("");
  const [fNotes, setFNotes] = useState("");

  // Confirmar exclusão
  const [confirmDelete, setConfirmDelete] = useState<Appointment | null>(null);

  // Done modal
  const [doneModal, setDoneModal] = useState<Appointment | null>(null);
  const [dDateBr, setDDateBr] = useState("");
  const [dSummary, setDSummary] = useState("");
  const [dRetBr, setDRetBr] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function loadData() {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const json = await res.json();
        const list = Object.entries(json.appointments || {}).map(
          ([id, v]: [string, any]) => ({ id, ...v }),
        );
        setItems(list);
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
    setFKind("consulta");
    setFTitle("");
    setFDateBr(isoToBr(todayISO()));
    setFTime("");
    setFPlace("");
    setFMaps("");
    setFDoctor("");
    setFNotes("");
  }

  function openEdit(a: Appointment) {
    setEditModal({ open: true, id: a.id });
    setFKind(a.kind || "consulta");
    setFTitle(a.title || "");
    setFDateBr(isoToBr(a.date));
    setFTime(a.time || "");
    setFPlace(a.place || "");
    setFMaps(a.mapsUrl || "");
    setFDoctor(a.doctor || "");
    setFNotes(a.notes || "");
  }

  async function saveAppointment(e: React.FormEvent) {
    e.preventDefault();
    const date = fDateBr ? brToIso(fDateBr) : "";
    if (!fTitle.trim() || (fDateBr && !date)) {
      showToast("Preencha o título e uma data válida (DD/MM/AAAA)");
      return;
    }
    const mapsUrl = normalizeMapsUrl(fMaps);
    if (fMaps.trim() && !mapsUrl) {
      showToast("Link do Google Maps inválido");
      return;
    }
    const id =
      editModal.id ||
      `a_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existing = items.find((x) => x.id === id);
    const payload = {
      kind: fKind,
      title: fTitle.trim(),
      date: date || todayISO(),
      time: fTime.trim(),
      place: fPlace.trim(),
      mapsUrl,
      doctor: fDoctor.trim(),
      notes: fNotes.trim(),
      doneDate: existing?.doneDate || null,
      summary: existing?.summary || "",
    };
    const res = await fetch(`/api/data/appointments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditModal({ open: false });
      showToast(editModal.id ? "Compromisso atualizado" : "Compromisso salvo");
      loadData();
    }
  }

  async function deleteAppointment(id: string) {
    const res = await fetch(`/api/data/appointments/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setEditModal({ open: false });
      setConfirmDelete(null);
      showToast("Compromisso excluído");
      loadData();
    }
  }

  function openDone(a: Appointment) {
    setDoneModal(a);
    const t = todayISO();
    setDDateBr(isoToBr(a.date && a.date <= t ? a.date : t));
    setDSummary(a.summary || "");
    setDRetBr("");
  }

  async function saveDone(e: React.FormEvent) {
    e.preventDefault();
    if (!doneModal) return;
    const doneDate = brToIso(dDateBr);
    if (!doneDate) {
      showToast("Use uma data válida (DD/MM/AAAA)");
      return;
    }
    const retDate = dRetBr ? brToIso(dRetBr) : "";
    if (dRetBr && !retDate) {
      showToast("Data de retorno inválida (DD/MM/AAAA)");
      return;
    }

    await fetch(`/api/data/appointments/${doneModal.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...doneModal,
        doneDate,
        summary: dSummary.trim(),
      }),
    });

    if (retDate) {
      const retId = `a_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await fetch(`/api/data/appointments/${retId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: doneModal.kind || "consulta",
          title: doneModal.title,
          date: retDate,
          time: "",
          place: doneModal.place || "",
          mapsUrl: doneModal.mapsUrl || "",
          doctor: doneModal.doctor || "",
          notes: "Retorno",
        }),
      });
    }

    setDoneModal(null);
    showToast(
      retDate ? "Registrado e retorno agendado" : "Marcado como realizado",
    );
    loadData();
  }

  async function reopenAppointment(a: Appointment) {
    const res = await fetch(`/api/data/appointments/${a.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...a, doneDate: null }),
    });
    if (res.ok) {
      showToast("Compromisso reaberto");
      loadData();
    }
  }

  async function addSuggested() {
    const base = birth || todayISO();
    const existing = new Set(items.map((a) => a.title.toLowerCase()));
    let added = 0;
    for (const s of SUGGESTED_AGENDA) {
      if (existing.has(s.title.toLowerCase())) continue;
      const date = s.days
        ? addDays(base, s.days)
        : addMonths(base, s.months || 0);
      const id = `as_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await fetch(`/api/data/appointments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: s.kind, title: s.title, date }),
      });
      added++;
    }
    showToast(
      added
        ? `${added} compromissos adicionados`
        : "Agenda sugerida já está completa",
    );
    loadData();
  }

  const t = todayISO();
  const pend = items
    .filter((a) => !a.doneDate)
    .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const done = items
    .filter((a) => a.doneDate)
    .sort((a, b) => (b.doneDate || "").localeCompare(a.doneDate || ""));
  const late = pend.filter((a) => a.date && a.date < t);
  const next = pend.filter((a) => !a.date || a.date >= t);

  return (
    <>
      <main>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[1.6rem]/[1.1] font-semibold">
              Agenda
            </h2>
            <p className="text-[0.9rem] text-ink2">
              {pend.length} {pend.length === 1 ? "pendente" : "pendentes"} ·{" "}
              {done.length} {done.length === 1 ? "realizado" : "realizados"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="flex items-center justify-center gap-2 font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-lg hover:scale-[1.02] px-3 py-1.5 text-sm shadow-md bg-sky-700 hover:bg-sky-800 duration-300 text-blue-ink"
              onClick={openNew}
            >
              <Plus className="w-4 h-4" /> Novo Agendamento
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mb-3.5 rounded-[22px] border border-line bg-surface px-4 py-10 text-center text-ink2 shadow-[0_8px_22px_-16px_var(--shadow)]">
            Carregando agenda…
          </div>
        ) : items.length === 0 ? (
          <div className="mb-3.5 rounded-[22px] border border-line bg-surface p-4 shadow-[0_8px_22px_-16px_var(--shadow)]">
            <p>Nenhum compromisso cadastrado ainda.</p>
            <p className="mt-1.5 text-[0.9rem] text-ink2">
              Cadastre consultas, exames e eventos (visitas, mesversário,
              passeios). Use “Agenda sugerida” para já trazer as consultas do
              primeiro ano e os testes do recém-nascido.
            </p>
          </div>
        ) : (
          <>
            {late.length > 0 && (
              <>
                <p className="mt-3 mb-1.5 text-[0.78rem] font-extrabold tracking-[0.06em] uppercase text-rose-ink">
                  Atrasados
                </p>
                {late.map((a) => (
                  <article
                    key={a.id}
                    className="mb-2.5 rounded-[20px] border p-3.5 border-rose bg-surface"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[1.05rem] font-extrabold wrap-anywhere">
                          {a.title}
                          {a.kind && (
                            <span className="ml-1 inline-block rounded-full bg-blue-soft px-2.25 py-0.5 align-[2px] text-[0.74rem] font-extrabold whitespace-nowrap text-blue-text">
                              {KIND_LABELS[a.kind] || a.kind}
                            </span>
                          )}
                        </h3>
                        <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                          <b className="text-ink">{fmtShort(a.date)}</b>
                          {a.time ? ` às ${a.time}` : ""}
                          {a.place ? ` · ${a.place}` : ""}
                          {a.doctor ? ` · ${a.doctor}` : ""}
                        </p>
                        {a.notes && (
                          <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                            {a.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-none gap-1.5">
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-blue-100 hover:bg-blue-200 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => openEdit(a)}
                          aria-label={`Editar ${a.title}`}
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-blue-100 hover:bg-blue-200 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => setConfirmDelete(a)}
                          aria-label={`Excluir ${a.title}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-[14px] px-3 py-1.5 text-[0.92rem] border-blue bg-blue text-blue-ink"
                        onClick={() => openDone(a)}
                      >
                        Marcar realizado
                      </button>
                      <MapsButton url={a.mapsUrl} />
                    </div>
                  </article>
                ))}
              </>
            )}

            {next.length > 0 && (
              <>
                <p className="mt-3 mb-1.5 text-[0.78rem] font-extrabold tracking-[0.06em] uppercase text-blue-text">
                  Próximos
                </p>
                {next.map((a) => (
                  <article
                    key={a.id}
                    className="mb-2.5 rounded-[20px] border p-3.5 border-line bg-surface"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[1.05rem] font-extrabold wrap-anywhere">
                          {a.title}
                          {a.kind && (
                            <span className="ml-1 inline-block rounded-full bg-blue-soft px-2.25 py-0.5 align-[2px] text-[0.74rem] font-extrabold whitespace-nowrap text-blue-text">
                              {KIND_LABELS[a.kind] || a.kind}
                            </span>
                          )}
                        </h3>
                        <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                          <b className="text-ink">{fmtShort(a.date)}</b>
                          {a.time ? ` às ${a.time}` : ""}
                          {a.place ? ` · ${a.place}` : ""}
                          {a.doctor ? ` · ${a.doctor}` : ""}
                        </p>
                        {a.notes && (
                          <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                            {a.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-none gap-2">
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-blue-100 hover:bg-blue-200 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => openEdit(a)}
                          aria-label={`Editar ${a.title}`}
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-blue-100 hover:bg-blue-200 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => setConfirmDelete(a)}
                          aria-label={`Excluir ${a.title}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-[14px] px-3 py-1.5 text-[0.92rem] border-blue bg-blue text-blue-ink"
                        onClick={() => openDone(a)}
                      >
                        Marcar realizado
                      </button>
                      <MapsButton url={a.mapsUrl} />
                    </div>
                  </article>
                ))}
              </>
            )}

            {done.length > 0 && (
              <>
                <p className="mt-3 mb-1.5 text-[0.78rem] font-extrabold tracking-[0.06em] uppercase text-(--mint-ink)">
                  Realizados
                </p>
                {done.map((a) => (
                  <article
                    key={a.id}
                    className="mb-2.5 rounded-[20px] border p-3.5 border-transparent bg-(--mint-soft)"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[1.05rem] font-extrabold wrap-anywhere">
                          {a.title}
                          {a.kind && (
                            <span className="ml-1 inline-block rounded-full bg-blue-soft px-2.25 py-0.5 align-[2px] text-[0.74rem] font-extrabold whitespace-nowrap text-blue-text">
                              {KIND_LABELS[a.kind] || a.kind}
                            </span>
                          )}
                        </h3>
                        <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                          <b className="text-ink">
                            Realizado em {fmtShort(a.doneDate || "")}
                          </b>
                          {a.doctor ? ` · ${a.doctor}` : ""}
                        </p>
                        {a.summary && (
                          <p className="mt-1.5 text-[0.9rem] wrap-anywhere text-ink2">
                            {a.summary}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-none gap-1.5">
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-neutral-50 hover:bg-neutral-100 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => openEdit(a)}
                          aria-label={`Editar ${a.title}`}
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="grid size-9 cursor-pointer place-items-center rounded-[10px] hover:scale-105 shadow-md bg-neutral-50 hover:bg-neutral-100 p-0 text-blue-900 active:scale-95 transition duration-300"
                          onClick={() => setConfirmDelete(a)}
                          aria-label={`Excluir ${a.title}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-9.5 rounded-[14px] px-3 py-1.5 text-[0.92rem] border-blue bg-transparent text-blue-text"
                        onClick={() => reopenAppointment(a)}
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
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditModal({ open: false });
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label={
              editModal.id ? "Editar compromisso" : "Novo compromisso"
            }
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-display text-[1.3rem]/[1.2] font-semibold">
                {editModal.id ? "Editar compromisso" : "Novo compromisso"}
              </h2>
              <button
                type="button"
                className="grid size-11 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
                onClick={() => setEditModal({ open: false })}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form
              className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
              onSubmit={saveAppointment}
            >
              <div className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Tipo
                </span>
                <div className="flex flex-wrap gap-2">
                  {(["consulta", "exame", "evento"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`inline-flex min-h-10 cursor-pointer items-center rounded-full border-[1.5px] px-3.5 py-1.5 text-[0.92rem] font-bold ${
                        fKind === k
                          ? "border-blue bg-blue-soft text-blue-text"
                          : "border-line bg-bg2"
                      }`}
                      onClick={() => setFKind(k)}
                    >
                      {KIND_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Título
                </span>
                <input
                  className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  type="text"
                  value={fTitle}
                  onChange={(e) => setFTitle(e.target.value)}
                  placeholder="Ex: Pediatra"
                  required
                />
              </label>
              <div className="grid grid-cols-[1fr_1fr] gap-2.5 *:min-w-0">
                <DateField label="Data" value={fDateBr} onChange={setFDateBr} />
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Horário
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="time"
                    value={fTime}
                    onChange={(e) => setFTime(e.target.value)}
                  />
                </label>
              </div>
              <div className="grid grid-cols-[1fr_1fr] gap-2.5 *:min-w-0">
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Local
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="text"
                    value={fPlace}
                    onChange={(e) => setFPlace(e.target.value)}
                    placeholder="Clínica / Hospital"
                  />
                </label>
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Profissional
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="text"
                    value={fDoctor}
                    onChange={(e) => setFDoctor(e.target.value)}
                    placeholder="Dr(a)."
                  />
                </label>
              </div>
              <div className="mb-3 grid gap-1.5">
                <label
                  htmlFor="f-maps"
                  className="text-[0.85rem] font-extrabold text-ink2"
                >
                  Link do Google Maps (opcional)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="f-maps"
                    className="min-h-11.5 min-w-0 flex-1 rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="text"
                    inputMode="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={fMaps}
                    onChange={(e) => setFMaps(e.target.value)}
                    placeholder="https://maps.app.goo.gl/..."
                  />
                  {normalizeMapsUrl(fMaps) ? (
                    <a
                      href={normalizeMapsUrl(fMaps)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11.5 flex-none items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-blue bg-blue px-3.5 py-2 text-[0.92rem] font-extrabold text-blue-ink no-underline active:scale-95 transition duration-300"
                    >
                      <MapPin size={16} aria-hidden="true" />
                      Abrir
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-11.5 flex-none items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-line bg-bg2 px-3.5 py-2 text-[0.92rem] font-extrabold text-ink2 opacity-55"
                    >
                      <MapPin size={16} aria-hidden="true" />
                      Abrir
                    </button>
                  )}
                </div>
                {fMaps.trim() && !normalizeMapsUrl(fMaps) && (
                  <p className="text-[0.82rem] font-bold text-rose-ink">
                    Cole um link válido do Google Maps.
                  </p>
                )}
              </div>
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
                {editModal.id && (
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-rose bg-transparent text-rose-ink"
                    onClick={() => deleteAppointment(editModal.id!)}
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

      {doneModal && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDoneModal(null);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label="Registrar realização"
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-display text-[1.3rem]/[1.2] font-semibold">
                {doneModal.title}
              </h2>
              <button
                type="button"
                className="grid size-11 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
                onClick={() => setDoneModal(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form
              className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
              onSubmit={saveDone}
            >
              <DateField
                label="Data em que aconteceu"
                value={dDateBr}
                onChange={setDDateBr}
                required
              />
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Resumo / Resultado (opcional)
                </span>
                <textarea
                  className="min-h-17.5 w-full resize-y rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  rows={2}
                  value={dSummary}
                  onChange={(e) => setDSummary(e.target.value)}
                />
              </label>
              <DateField
                label="Marcar retorno para (opcional)"
                value={dRetBr}
                onChange={setDRetBr}
                hint="Cria um novo compromisso com o mesmo título e profissional."
              />
              <div className="mt-2 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-blue bg-transparent text-blue-text"
                  onClick={() => setDoneModal(null)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-blue bg-blue text-blue-ink flex-[1_1_140px]"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label="Confirmar exclusão"
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-display text-[1.3rem]/[1.2] font-semibold">
                Tem certeza?
              </h2>
              <button
                type="button"
                className="grid size-11 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
                onClick={() => setConfirmDelete(null)}
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <div className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
              <p className="text-[0.9rem] text-ink2">
                Excluir o compromisso &ldquo;{confirmDelete.title}&rdquo;?
              </p>
              <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-blue bg-transparent text-blue-text"
                  onClick={() => setConfirmDelete(null)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="inline-flex items-center justify-center gap-2 border-[1.5px] font-extrabold disabled:cursor-default disabled:opacity-55 min-h-11 rounded-[14px] px-4 py-2 border-rose bg-rose text-white flex-[1_1_140px]"
                  onClick={() => deleteAppointment(confirmDelete.id)}
                >
                  Excluir
                </button>
              </div>
            </div>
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
