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
              setPhotos((prev) => (prev.includes(d.url) ? prev : [...prev, d.url]));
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
      <header className="top">
        <div className="brand">
          <div>
            <h1>Matteo Yemi</h1>
            <p id="age" className={loadingAge ? "pulse" : undefined}>
              {loadingAge ? "calculando..." : age}
            </p>
          </div>
        </div>
        <button
          className="icon-btn"
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ficha do Matteo"
          style={photo ? { padding: 0, overflow: "hidden" } : undefined}
        >
          {photo ? (
            <img
              src={photo}
              alt="Foto do Matteo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "50%",
              }}
            />
          ) : (
            <svg
              className="ic"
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
          className="ov"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Ficha do Matteo"
          >
            <div className="sheet-h">
              <h2>Ficha do Matteo</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Fechar"
              >
                <svg
                  className="ic"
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
            <form className="sheet-b" onSubmit={handleSave}>
              <div className="fld">
                <span className="lbl">Foto de perfil</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      background: "var(--blue-soft)",
                      overflow: "hidden",
                      display: "grid",
                      placeItems: "center",
                      flex: "none",
                      border: "1px solid var(--line)",
                    }}
                  >
                    {photo ? (
                      <img
                        src={photo}
                        alt="Prévia"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <svg
                        className="ic"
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
                  <label className="btn small" style={{ cursor: "pointer" }}>
                    Escolher foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      hidden
                    />
                  </label>
                  {photos.length > 0 && (
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, width: "100%" }}>
                      {photos.map((url) => (
                        <button
                          key={url}
                          type="button"
                          onClick={() => setPhoto(url)}
                          aria-label={`Escolher ${url}`}
                          style={{
                            width: 44,
                            height: 44,
                            padding: 0,
                            borderRadius: "50%",
                            overflow: "hidden",
                            border: photo === url ? "2.5px solid var(--blue)" : "1.5px solid var(--line)",
                            background: "var(--bg2)",
                          }}
                        >
                          <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        </button>
                      ))}
                    </div>
                  )}
                  {photo && (
                    <button
                      type="button"
                      className="btn small danger"
                      onClick={() => setPhoto("")}
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Nascimento</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="DD/MM/AAAA"
                    maxLength={10}
                    value={birthBr}
                    onChange={(e) => handleDateMask(e.target.value)}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Hora</span>
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                  />
                </label>
              </div>
              {err && (
                <p className="hint" style={{ color: "var(--rose-ink)" }}>
                  {err}
                </p>
              )}
              <label className="fld">
                <span className="lbl">Peso ao nascer (gramas)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder="Ex: 3250"
                  value={birthWeight}
                  onChange={(e) => setBirthWeight(e.target.value)}
                />
              </label>
              <div className="two">
                <label className="fld">
                  <span className="lbl">Pediatra</span>
                  <input
                    type="text"
                    placeholder="Nome"
                    value={pediatrician}
                    onChange={(e) => setPediatrician(e.target.value)}
                  />
                </label>
                <label className="fld">
                  <span className="lbl">Telefone</span>
                  <input
                    type="tel"
                    placeholder="(11) 99999-9999"
                    value={pedPhone}
                    onChange={(e) => setPedPhone(e.target.value)}
                  />
                </label>
              </div>
              <div className="sheet-f">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn primary" disabled={saving}>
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
