'use client';

import { useEffect, useState } from 'react';

type Appointment = {
  id: string;
  kind?: 'consulta' | 'exame' | 'evento';
  title: string;
  date: string;
  time?: string;
  place?: string;
  doctor?: string;
  notes?: string;
  doneDate?: string | null;
  summary?: string;
};

const pad = (n: number) => (n < 10 ? '0' + n : '' + n);
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function parseD(s: string) {
  const p = s.split('-').map(Number);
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
  const p = s.split('-').map(Number);
  const d = new Date(p[0], p[1] - 1 + m, 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(p[2], last));
  return toISO(d);
}
function fmtShort(s: string) {
  if (!s) return '';
  const t = todayISO();
  if (s === t) return 'Hoje';
  if (s === addDays(t, 1)) return 'Amanhã';
  if (s === addDays(t, -1)) return 'Ontem';
  const d = parseD(s);
  const wd = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][d.getDay()];
  const mo = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][d.getMonth()];
  return `${wd}, ${d.getDate()} ${mo}`;
}
function isoToBr(s?: string | null) {
  if (!s) return '';
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
}
function brToIso(s: string) {
  if (!s) return '';
  const m = s.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return '';
  const d = +m[1], mo = +m[2], y = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
  return `${m[3]}-${m[2]}-${m[1]}`;
}
function maskDate(val: string) {
  const d = val.replace(/\D/g, '').slice(0, 8);
  if (d.length > 4) return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
  if (d.length > 2) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return d;
}

const KIND_LABELS: Record<string, string> = {
  consulta: 'Consulta',
  exame: 'Exame',
  evento: 'Evento',
};

const SUGGESTED_AGENDA: Array<{ title: string; kind: 'consulta' | 'exame'; days?: number; months?: number }> = [
  { title: 'Teste do Pezinho', kind: 'exame', days: 3 },
  { title: 'Teste da Orelhinha', kind: 'exame', days: 7 },
  { title: 'Teste do Olhinho', kind: 'exame', days: 7 },
  { title: '1ª Consulta Pediatra (15 dias)', kind: 'consulta', days: 15 },
  { title: 'Consulta Pediatra (1 mês)', kind: 'consulta', months: 1 },
  { title: 'Consulta Pediatra (2 meses)', kind: 'consulta', months: 2 },
  { title: 'Consulta Pediatra (4 meses)', kind: 'consulta', months: 4 },
  { title: 'Consulta Pediatra (6 meses)', kind: 'consulta', months: 6 },
  { title: 'Consulta Pediatra (9 meses)', kind: 'consulta', months: 9 },
  { title: 'Consulta Pediatra (12 meses)', kind: 'consulta', months: 12 },
];

export default function AgendaPage() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [birth, setBirth] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Edit/New modal
  const [editModal, setEditModal] = useState<{ open: boolean; id?: string }>({ open: false });
  const [fKind, setFKind] = useState<'consulta' | 'exame' | 'evento'>('consulta');
  const [fTitle, setFTitle] = useState('');
  const [fDateBr, setFDateBr] = useState('');
  const [fTime, setFTime] = useState('');
  const [fPlace, setFPlace] = useState('');
  const [fDoctor, setFDoctor] = useState('');
  const [fNotes, setFNotes] = useState('');

  // Done modal
  const [doneModal, setDoneModal] = useState<Appointment | null>(null);
  const [dDateBr, setDDateBr] = useState('');
  const [dSummary, setDSummary] = useState('');
  const [dRetBr, setDRetBr] = useState('');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function loadData() {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const json = await res.json();
        const list = Object.entries(json.appointments || {}).map(([id, v]: [string, any]) => ({ id, ...v }));
        setItems(list);
        setBirth(json.profile?.main?.birth || '');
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
    setFKind('consulta');
    setFTitle('');
    setFDateBr(isoToBr(todayISO()));
    setFTime('');
    setFPlace('');
    setFDoctor('');
    setFNotes('');
  }

  function openEdit(a: Appointment) {
    setEditModal({ open: true, id: a.id });
    setFKind(a.kind || 'consulta');
    setFTitle(a.title || '');
    setFDateBr(isoToBr(a.date));
    setFTime(a.time || '');
    setFPlace(a.place || '');
    setFDoctor(a.doctor || '');
    setFNotes(a.notes || '');
  }

  async function saveAppointment(e: React.FormEvent) {
    e.preventDefault();
    const date = fDateBr ? brToIso(fDateBr) : '';
    if (!fTitle.trim() || (fDateBr && !date)) {
      showToast('Preencha o título e uma data válida (DD/MM/AAAA)');
      return;
    }
    const id = editModal.id || `a_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const existing = items.find((x) => x.id === id);
    const payload = {
      kind: fKind,
      title: fTitle.trim(),
      date: date || todayISO(),
      time: fTime.trim(),
      place: fPlace.trim(),
      doctor: fDoctor.trim(),
      notes: fNotes.trim(),
      doneDate: existing?.doneDate || null,
      summary: existing?.summary || '',
    };
    const res = await fetch(`/api/data/appointments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setEditModal({ open: false });
      showToast(editModal.id ? 'Compromisso atualizado' : 'Compromisso salvo');
      loadData();
    }
  }

  async function deleteAppointment(id: string) {
    const res = await fetch(`/api/data/appointments/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setEditModal({ open: false });
      showToast('Compromisso excluído');
      loadData();
    }
  }

  function openDone(a: Appointment) {
    setDoneModal(a);
    const t = todayISO();
    setDDateBr(isoToBr(a.date && a.date <= t ? a.date : t));
    setDSummary(a.summary || '');
    setDRetBr('');
  }

  async function saveDone(e: React.FormEvent) {
    e.preventDefault();
    if (!doneModal) return;
    const doneDate = brToIso(dDateBr);
    if (!doneDate) {
      showToast('Use uma data válida (DD/MM/AAAA)');
      return;
    }
    const retDate = dRetBr ? brToIso(dRetBr) : '';
    if (dRetBr && !retDate) {
      showToast('Data de retorno inválida (DD/MM/AAAA)');
      return;
    }

    await fetch(`/api/data/appointments/${doneModal.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...doneModal, doneDate, summary: dSummary.trim() }),
    });

    if (retDate) {
      const retId = `a_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await fetch(`/api/data/appointments/${retId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: doneModal.kind || 'consulta',
          title: doneModal.title,
          date: retDate,
          time: '',
          place: doneModal.place || '',
          doctor: doneModal.doctor || '',
          notes: 'Retorno',
        }),
      });
    }

    setDoneModal(null);
    showToast(retDate ? 'Registrado e retorno agendado' : 'Marcado como realizado');
    loadData();
  }

  async function reopenAppointment(a: Appointment) {
    const res = await fetch(`/api/data/appointments/${a.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...a, doneDate: null }),
    });
    if (res.ok) {
      showToast('Compromisso reaberto');
      loadData();
    }
  }

  async function addSuggested() {
    const base = birth || todayISO();
    const existing = new Set(items.map((a) => a.title.toLowerCase()));
    let added = 0;
    for (const s of SUGGESTED_AGENDA) {
      if (existing.has(s.title.toLowerCase())) continue;
      const date = s.days ? addDays(base, s.days) : addMonths(base, s.months || 0);
      const id = `as_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      await fetch(`/api/data/appointments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: s.kind, title: s.title, date }),
      });
      added++;
    }
    showToast(added ? `${added} compromissos adicionados` : 'Agenda sugerida já está completa');
    loadData();
  }

  const t = todayISO();
  const pend = items.filter((a) => !a.doneDate).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const done = items.filter((a) => a.doneDate).sort((a, b) => (b.doneDate || '').localeCompare(a.doneDate || ''));
  const late = pend.filter((a) => a.date && a.date < t);
  const next = pend.filter((a) => !a.date || a.date >= t);

  return (
    <>
      <main>
        <div className="page-h">
          <div>
            <h2>Agenda</h2>
            <p className="sub">
              {pend.length} {pend.length === 1 ? 'pendente' : 'pendentes'} · {done.length}{' '}
              {done.length === 1 ? 'realizado' : 'realizados'}
            </p>
          </div>
          <div className="acts">
            <button type="button" className="btn small" onClick={addSuggested}>
              Agenda sugerida
            </button>
            <button type="button" className="btn primary small" onClick={openNew}>
              + Novo
            </button>
          </div>
        </div>

        {loading ? (
          <div className="card skel">Carregando agenda…</div>
        ) : items.length === 0 ? (
          <div className="card">
            <p>Nenhum compromisso cadastrado ainda.</p>
            <p className="sub" style={{ marginTop: 6 }}>
              Cadastre consultas, exames e eventos (visitas, mesversário, passeios). Use “Agenda sugerida” para já
              trazer as consultas do primeiro ano e os testes do recém-nascido.
            </p>
          </div>
        ) : (
          <>
            {late.length > 0 && (
              <>
                <p className="grp">Atrasados</p>
                {late.map((a) => (
                  <article key={a.id} className="item late">
                    <div className="item-h">
                      <div>
                        <h3>
                          {a.title}
                          {a.kind && <span className="pill">{KIND_LABELS[a.kind] || a.kind}</span>}
                        </h3>
                        <p className="meta">
                          <b>{fmtShort(a.date)}</b>
                          {a.time ? ` às ${a.time}` : ''}
                          {a.place ? ` · ${a.place}` : ''}
                          {a.doctor ? ` · ${a.doctor}` : ''}
                        </p>
                        {a.notes && <p className="meta">{a.notes}</p>}
                      </div>
                      <button type="button" className="icon-btn" onClick={() => openEdit(a)} aria-label={`Editar ${a.title}`}>
                        ✎
                      </button>
                    </div>
                    <div className="item-f">
                      <button type="button" className="btn primary small" onClick={() => openDone(a)}>
                        Marcar realizado
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}

            {next.length > 0 && (
              <>
                <p className="grp plain" style={{ color: 'var(--blue-text)' }}>
                  Próximos
                </p>
                {next.map((a) => (
                  <article key={a.id} className="item">
                    <div className="item-h">
                      <div>
                        <h3>
                          {a.title}
                          {a.kind && <span className="pill">{KIND_LABELS[a.kind] || a.kind}</span>}
                        </h3>
                        <p className="meta">
                          <b>{fmtShort(a.date)}</b>
                          {a.time ? ` às ${a.time}` : ''}
                          {a.place ? ` · ${a.place}` : ''}
                          {a.doctor ? ` · ${a.doctor}` : ''}
                        </p>
                        {a.notes && <p className="meta">{a.notes}</p>}
                      </div>
                      <button type="button" className="icon-btn" onClick={() => openEdit(a)} aria-label={`Editar ${a.title}`}>
                        ✎
                      </button>
                    </div>
                    <div className="item-f">
                      <button type="button" className="btn primary small" onClick={() => openDone(a)}>
                        Marcar realizado
                      </button>
                    </div>
                  </article>
                ))}
              </>
            )}

            {done.length > 0 && (
              <>
                <p className="grp" style={{ color: 'var(--mint-ink)' }}>
                  Realizados
                </p>
                {done.map((a) => (
                  <article key={a.id} className="item done">
                    <div className="item-h">
                      <div>
                        <h3>
                          {a.title}
                          {a.kind && <span className="pill">{KIND_LABELS[a.kind] || a.kind}</span>}
                        </h3>
                        <p className="meta">
                          <b>Realizado em {fmtShort(a.doneDate || '')}</b>
                          {a.doctor ? ` · ${a.doctor}` : ''}
                        </p>
                        {a.summary && <p className="meta">{a.summary}</p>}
                      </div>
                      <button type="button" className="icon-btn" onClick={() => openEdit(a)} aria-label={`Editar ${a.title}`}>
                        ✎
                      </button>
                    </div>
                    <div className="item-f">
                      <button type="button" className="btn small" onClick={() => reopenAppointment(a)}>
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
        <div className="ov" onClick={(e) => { if (e.target === e.currentTarget) setEditModal({ open: false }); }}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={editModal.id ? 'Editar compromisso' : 'Novo compromisso'}>
            <div className="sheet-h">
              <h2>{editModal.id ? 'Editar compromisso' : 'Novo compromisso'}</h2>
              <button type="button" className="icon-btn" onClick={() => setEditModal({ open: false })} aria-label="Fechar">
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveAppointment}>
              <div className="fld">
                <span className="lbl">Tipo</span>
                <div className="chips">
                  {(['consulta', 'exame', 'evento'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={`fchip${fKind === k ? ' on' : ''}`}
                      onClick={() => setFKind(k)}
                    >
                      {KIND_LABELS[k]}
                    </button>
                  ))}
                </div>
              </div>
              <label className="fld">
                <span className="lbl">Título</span>
                <input type="text" value={fTitle} onChange={(e) => setFTitle(e.target.value)} placeholder="Ex: Pediatra" required />
              </label>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Data</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    value={fDateBr}
                    onChange={(e) => setFDateBr(maskDate(e.target.value))}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Horário</span>
                  <input type="time" value={fTime} onChange={(e) => setFTime(e.target.value)} />
                </label>
              </div>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Local</span>
                  <input type="text" value={fPlace} onChange={(e) => setFPlace(e.target.value)} placeholder="Clínica / Hospital" />
                </label>
                <label className="fld">
                  <span className="lbl">Profissional</span>
                  <input type="text" value={fDoctor} onChange={(e) => setFDoctor(e.target.value)} placeholder="Dr(a)." />
                </label>
              </div>
              <label className="fld">
                <span className="lbl">Observações</span>
                <textarea rows={2} value={fNotes} onChange={(e) => setFNotes(e.target.value)} placeholder="Opcional" />
              </label>
              <div className="sheet-f">
                {editModal.id && (
                  <button type="button" className="btn danger" onClick={() => deleteAppointment(editModal.id!)}>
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
        <div className="ov" onClick={(e) => { if (e.target === e.currentTarget) setDoneModal(null); }}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="Registrar realização">
            <div className="sheet-h">
              <h2>{doneModal.title}</h2>
              <button type="button" className="icon-btn" onClick={() => setDoneModal(null)} aria-label="Fechar">
                ✕
              </button>
            </div>
            <form className="sheet-b" onSubmit={saveDone}>
              <label className="fld">
                <span className="lbl">Data em que aconteceu</span>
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
              <label className="fld">
                <span className="lbl">Resumo / Resultado (opcional)</span>
                <textarea rows={2} value={dSummary} onChange={(e) => setDSummary(e.target.value)} />
              </label>
              <label className="fld">
                <span className="lbl">Marcar retorno para (opcional)</span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="DD/MM/AAAA"
                  maxLength={10}
                  value={dRetBr}
                  onChange={(e) => setDRetBr(maskDate(e.target.value))}
                />
                <em>Cria um novo compromisso com o mesmo título e profissional.</em>
              </label>
              <div className="sheet-f">
                <button type="button" className="btn" onClick={() => setDoneModal(null)}>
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

      {toast && (
        <div className="toast on" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
