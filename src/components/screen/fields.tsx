"use client";

import { useId, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const round = (n: number) => Math.round(n * 100) / 100;

/** A number that can be cleared and retyped; anything outside the limits is corrected on leaving the field */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  hideLabel = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  hideLabel?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="tc-field">
      <label htmlFor={id} className={hideLabel ? "tc-sr" : undefined}>{label}</label>
      <input
        id={id}
        className="tc-input"
        type="number"
        min={min}
        max={max}
        step={step}
        value={draft ?? round(value)}
        onChange={(e) => {
          setDraft(e.target.value);
          const typed = e.target.valueAsNumber;
          if (typed >= min && typed <= max) onChange(typed);
        }}
        onBlur={(e) => {
          const typed = e.target.valueAsNumber;
          if (draft !== null && Number.isFinite(typed)) onChange(Math.min(max, Math.max(min, typed)));
          setDraft(null);
        }}
      />
    </div>
  );
}

/** Text that takes effect on Enter or on leaving the field, so a half-typed address is never loaded */
export function AddressField({
  label,
  value,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  hint: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft !== value) onChange(draft);
    setDraft(null);
  };
  return (
    <div className="tc-field tc-screen-wide">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="tc-input"
        type="text"
        inputMode="url"
        spellCheck={false}
        placeholder={placeholder}
        aria-describedby={`${id}-hint`}
        value={draft ?? value}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
        }}
      />
      <span id={`${id}-hint`} className="tc-screen-hint">{hint}</span>
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hideLabel = false,
  list,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hideLabel?: boolean;
  list?: string;
}) {
  const id = useId();
  return (
    <div className="tc-field">
      <label htmlFor={id} className={hideLabel ? "tc-sr" : undefined}>{label}</label>
      <input
        id={id}
        className="tc-input"
        type="text"
        list={list}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div className="tc-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="tc-input tc-screen-color" type="color" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Record<T, string>;
}) {
  const id = useId();
  return (
    <div className="tc-field">
      <span id={id} className="tc-label">{label}</span>
      <Select value={value} onValueChange={(v) => onChange(v as T)}>
        <SelectTrigger aria-labelledby={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(options) as T[]).map((key) => (
            <SelectItem key={key} value={key}>{options[key]}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function Toggle({ label, pressed, onChange }: { label: string; pressed: boolean; onChange: (pressed: boolean) => void }) {
  return (
    <button type="button" className="tc-chip" aria-pressed={pressed} onClick={() => onChange(!pressed)}>
      {label}
    </button>
  );
}
