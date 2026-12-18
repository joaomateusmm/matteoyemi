"use client";

import { useId, useRef } from "react";
import type { ClipboardEvent, KeyboardEvent, ReactNode } from "react";

/**
 * Campo de data com três inputs independentes: Dia, Mês e Ano.
 *
 * - `value` / `onChange` usam o MESMO formato "DD/MM/AAAA" que os forms já usam,
 *   então dá pra trocar direto no lugar do <input> antigo (brToIso / isoToBr continuam valendo).
 * - Enquanto a data está incompleta, o valor emitido é parcial (ex.: "05//"), e
 *   brToIso() devolve "" — igual ao comportamento anterior para datas inválidas.
 * - Quando o campo está totalmente vazio, emite "".
 */

type Props = {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  /** Texto de apoio abaixo do campo (opcional) */
  hint?: ReactNode;
  className?: string;
};

const MAX = [2, 2, 4] as const;
const PLACEHOLDERS = ["DD", "MM", "AAAA"] as const;
const ARIA = ["Dia", "Mês", "Ano"] as const;

const inputCls =
  "min-h-11.5 w-full min-w-0 rounded-xl border-[1.5px] border-line bg-bg2 px-1 py-2.5 text-center text-[16px] tabular-nums";

function parse(value: string): [string, string, string] {
  const p = (value || "").split("/");
  return [
    (p[0] || "").replace(/\D/g, "").slice(0, 2),
    (p[1] || "").replace(/\D/g, "").slice(0, 2),
    (p[2] || "").replace(/\D/g, "").slice(0, 4),
  ];
}

function compose(parts: string[]) {
  return parts.every((p) => p === "") ? "" : parts.join("/");
}

export default function DateField({
  label,
  value,
  onChange,
  required,
  hint,
  className = "",
}: Props) {
  const labelId = useId();
  const refs = useRef<Array<HTMLInputElement | null>>([null, null, null]);
  const parts = parse(value);

  function focusField(i: number) {
    const el = refs.current[i];
    if (!el) return;
    el.focus();
    el.select();
  }

  function emit(next: string[]) {
    onChange(compose(next));
  }

  function handleChange(i: number, raw: string) {
    let v = raw.replace(/\D/g, "").slice(0, MAX[i]);
    let advance = false;

    if (i < 2) {
      const limit = i === 0 ? 31 : 12;
      const firstMax = i === 0 ? 3 : 1;
      if (v.length === 1 && Number(v) > firstMax) {
        // "5" no dia vira "05" e já pula pro próximo
        v = "0" + v;
        advance = true;
      } else if (v.length === 2) {
        if (Number(v) > limit) v = String(limit);
        advance = true;
      }
    }

    const next = [...parts];
    next[i] = v;
    emit(next);
    if (advance) focusField(i + 1);
  }

  function handleBlur(i: number) {
    // Lê o valor ATUAL direto do DOM: quando o foco muda durante o onChange,
    // `parts` ainda é o valor antigo (ex.: "3" em vez de "30") e sobrescreveria o campo.
    const current = [0, 1, 2].map((k) => refs.current[k]?.value ?? "");
    // "5" -> "05" ao sair do campo de dia/mês
    if (i < 2 && current[i].length === 1 && current[i] !== "0") {
      current[i] = "0" + current[i];
      emit(current);
    }
  }

  function handleKeyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    const el = e.currentTarget;

    if (["/", ".", "-", " "].includes(e.key)) {
      e.preventDefault();
      if (i < 2 && parts[i] !== "") focusField(i + 1);
      return;
    }
    if (e.key === "Backspace" && parts[i] === "" && i > 0) {
      e.preventDefault();
      focusField(i - 1);
      return;
    }
    if (
      e.key === "ArrowLeft" &&
      el.selectionStart === 0 &&
      el.selectionEnd === 0 &&
      i > 0
    ) {
      e.preventDefault();
      focusField(i - 1);
      return;
    }
    if (
      e.key === "ArrowRight" &&
      el.selectionStart === el.value.length &&
      el.selectionEnd === el.value.length &&
      i < 2
    ) {
      e.preventDefault();
      focusField(i + 1);
    }
  }

  function handlePaste(i: number, e: ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text").trim();
    if (!text) return;
    e.preventDefault();

    // Aceita "AAAA-MM-DD" (ISO) além de "DD/MM/AAAA"
    const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) {
      emit([iso[3], iso[2], iso[1]]);
      focusField(2);
      return;
    }

    const digits = text.replace(/\D/g, "");
    if (!digits) return;

    if (digits.length >= 8) {
      emit([digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)]);
      focusField(2);
      return;
    }

    // Colagem parcial: distribui a partir do campo atual
    const next = [...parts];
    let pos = 0;
    let idx = i;
    while (idx < 3 && pos < digits.length) {
      next[idx] = digits.slice(pos, pos + MAX[idx]);
      pos += MAX[idx];
      idx++;
    }
    emit(next);
    focusField(Math.min(idx, 2));
  }

  return (
    <div
      className={`mb-3 grid gap-1.5 ${className}`}
      role="group"
      aria-labelledby={labelId}
    >
      <span id={labelId} className="text-[0.85rem] font-extrabold text-ink2">
        {label}
      </span>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1.7fr] items-center gap-1.5 *:min-w-0">
        {[0, 1, 2].map((i) => (
          <FieldPart
            key={i}
            i={i}
            refs={refs}
            value={parts[i]}
            required={required}
            onChange={handleChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
          />
        ))}
      </div>
      {hint && <em className="text-[0.82rem] text-ink2 not-italic">{hint}</em>}
    </div>
  );
}

function FieldPart({
  i,
  refs,
  value,
  required,
  onChange,
  onBlur,
  onKeyDown,
  onPaste,
}: {
  i: number;
  refs: React.MutableRefObject<Array<HTMLInputElement | null>>;
  value: string;
  required?: boolean;
  onChange: (i: number, raw: string) => void;
  onBlur: (i: number) => void;
  onKeyDown: (i: number, e: KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (i: number, e: ClipboardEvent<HTMLInputElement>) => void;
}) {
  return (
    <>
      <input
        ref={(el) => {
          refs.current[i] = el;
        }}
        className={inputCls}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={PLACEHOLDERS[i]}
        aria-label={ARIA[i]}
        maxLength={MAX[i]}
        required={required}
        value={value}
        onChange={(e) => onChange(i, e.target.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => onBlur(i)}
        onKeyDown={(e) => onKeyDown(i, e)}
        onPaste={(e) => onPaste(i, e)}
      />
      {i < 2 && (
        <span aria-hidden="true" className="font-bold text-ink2">
          /
        </span>
      )}
    </>
  );
}
