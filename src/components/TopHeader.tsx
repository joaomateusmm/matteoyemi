"use client";

import { useEffect, useState } from "react";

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
function isoToBr(s?: string) {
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

export default function TopHeader() {
  const [age, setAge] = useState("");
  const [loadingAge, setLoadingAge] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [birthBr, setBirthBr] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthWeight, setBirthWeight] = useState("");
  const [pediatrician, setPediatrician] = useState("");
  const [pedPhone, setPedPhone] = useState("");
  const [photo, setPhoto] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/data")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const p = d?.profile?.main || {};
        if (p.birth) setAge(ageText(p.birth));
        setBirthBr(isoToBr(p.birth));
        setBirthTime(p.birthTime || "");
        setBirthWeight(p.birthWeight ? String(p.birthWeight) : "");
        setPediatrician(p.pediatrician || "");
        setPedPhone(p.pedPhone || "");
        setPhoto(p.photo || "");
      })
      .catch(() => {})
      .finally(() => setLoadingAge(false));
    fetch("/api/photos")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.photos)) setPhotos(d.photos);
      })
      .catch(() => {});
  }, []);

  function handleDateMask(val: string) {
    const d = val.replace(/\D/g, "").slice(0, 8);
    if (d.length > 4)
      setBirthBr(`${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`);
    else if (d.length > 2) setBirthBr(`${d.slice(0, 2)}/${d.slice(2)}`);
    else setBirthBr(d);
    setErr("");
  }

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        fetch("/api/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.url) {
              setPhotos((prev) =>
                prev.includes(d.url) ? prev : [...prev, d.url],
              );
              setPhoto(d.url);
            }
          })
          .catch(() => {});
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const iso = birthBr ? brToIso(birthBr) : "";
    if (birthBr && !iso) {
      setErr("Use uma data válida no formato DD/MM/AAAA");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        birth: iso || null,
        birthTime: birthTime.trim(),
        birthWeight: birthWeight ? Number(birthWeight) : null,
        pediatrician: pediatrician.trim(),
        pedPhone: pedPhone.trim(),
        photo: photo || null,
      };
      const res = await fetch("/api/data/profile/main", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setAge(ageText(iso || undefined));
        setOpen(false);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <header className="mb-4.5 flex items-center justify-between gap-3.5 border-b border-line pb-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <div>
            <h1 className="font-display text-[1.85rem]/[1.1] font-semibold tracking-[0.2px]">
              Matteo Yemi
            </h1>
            <p
              id="age"
              className={`mt-0.5 text-base leading-[1.45] font-bold text-ink2${loadingAge ? " animate-pulse-soft" : ""}`}
            >
              {loadingAge ? "calculando..." : age}
            </p>
          </div>
        </div>
        <button
          className={`grid size-12.5 shrink-0 place-items-center rounded-full border border-line bg-surface text-ink2 hover:text-blue-text${photo ? " overflow-hidden" : ""}`}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ficha do Matteo"
        >
          {photo ? (
            <img
              src={photo}
              alt="Foto do Matteo"
              className="size-full rounded-full object-cover"
            />
          ) : (
            <svg
              className="block shrink-0"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8.5" r="3.5" />
              <path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" />
            </svg>
          )}
        </button>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-20 flex items-end justify-center bg-veil min-[600px]:items-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-135 overflow-auto rounded-t-[26px] bg-surface pt-1.5 min-[600px]:rounded-[26px]"
            role="dialog"
            aria-modal="true"
            aria-label="Ficha do Matteo"
          >
            <div className="sticky top-0 z-1 flex items-center justify-between gap-2 bg-surface pt-2.5 pr-3 pl-5">
              <h2 className="font-display text-[1.3rem]/[1.2] font-semibold">
                Ficha do Matteo
              </h2>
              <button
                type="button"
                className="grid size-11 shrink-0 place-items-center rounded-full bg-transparent text-ink2 hover:bg-blue-soft hover:text-blue-text"
                onClick={() => setOpen(false)}
                aria-label="Fechar"
              >
                <svg
                  className="block shrink-0"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form
              className="px-5 pt-2 pb-[calc(20px+env(safe-area-inset-bottom,0px))]"
              onSubmit={handleSave}
            >
              <div className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Foto de perfil
                </span>
                <div className="flex items-center gap-3">
                  <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-blue-soft">
                    {photo ? (
                      <img
                        src={photo}
                        alt="Prévia"
                        className="size-full object-cover"
                      />
                    ) : (
                      <svg
                        className="block shrink-0"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                      >
                        <circle cx="12" cy="8.5" r="3.5" />
                        <path d="M5 20c.8-3.6 3.5-5.5 7-5.5s6.2 1.9 7 5.5" />
                      </svg>
                    )}
                  </div>
                  <label className="inline-flex min-h-9.5 cursor-pointer items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-3 py-1.5 text-[0.92rem] font-extrabold text-blue-text">
                    Escolher foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      hidden
                    />
                  </label>
                  {photos.length > 0 && (
                    <div className="mt-2 flex w-full flex-wrap gap-2">
                      {photos.map((url) => (
                        <button
                          key={url}
                          type="button"
                          onClick={() => setPhoto(url)}
                          aria-label={`Escolher ${url}`}
                          className={`size-11 overflow-hidden rounded-full bg-bg2 p-0 ${
                            photo === url
                              ? "border-[2.5px] border-blue"
                              : "border-[1.5px] border-line"
                          }`}
                        >
                          <img
                            src={url}
                            alt=""
                            className="size-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  {photo && (
                    <button
                      type="button"
                      className="inline-flex min-h-9.5 items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-rose bg-transparent px-3 py-1.5 text-[0.92rem] font-extrabold text-rose-ink"
                      onClick={() => setPhoto("")}
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 *:min-w-0">
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Nascimento
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="text"
                    inputMode="numeric"
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    value={birthBr}
                    onChange={(e) => handleDateMask(e.target.value)}
                  />
                </label>
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Hora
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                  />
                </label>
              </div>
              {err && (
                <p className="mb-2.5 text-[0.88rem] text-rose-ink">{err}</p>
              )}
              <label className="mb-3 grid gap-1.5">
                <span className="text-[0.85rem] font-extrabold text-ink2">
                  Peso ao nascer (gramas)
                </span>
                <input
                  className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                  type="number"
                  inputMode="numeric"
                  placeholder="Ex: 3250"
                  value={birthWeight}
                  onChange={(e) => setBirthWeight(e.target.value)}
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5 *:min-w-0">
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Pediatra
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="text"
                    placeholder="Nome"
                    value={pediatrician}
                    onChange={(e) => setPediatrician(e.target.value)}
                  />
                </label>
                <label className="mb-3 grid gap-1.5">
                  <span className="text-[0.85rem] font-extrabold text-ink2">
                    Telefone
                  </span>
                  <input
                    className="min-h-11.5 w-full rounded-xl border-[1.5px] border-line bg-bg2 px-3 py-2.5 text-[16px]"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    value={pedPhone}
                    onChange={(e) => setPedPhone(e.target.value)}
                  />
                </label>
              </div>
              <div className="mt-2 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-transparent px-4 py-2 font-extrabold text-blue-text"
                  onClick={() => setOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex min-h-11 flex-[1_1_140px] items-center justify-center gap-2 rounded-[14px] border-[1.5px] border-blue bg-blue px-4 py-2 font-extrabold text-blue-ink disabled:cursor-default disabled:opacity-55"
                  disabled={saving}
                >
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
