"use client";

import { useLayoutEffect, useRef, useState } from "react";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/**
 * A segmented control: 44px boxes with the grey selected pill drawn inside, sliding between options.
 * As tabs (role="tablist") the arrow keys move the selection.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  asTabs = false,
  controls,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  asTabs?: boolean;
  /** id of the panel the tabs control */
  controls?: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const index = options.findIndex((o) => o.value === value);

  useLayoutEffect(() => {
    const measure = () => {
      const el = index >= 0 ? refs.current[index] : null;
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [index, options.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!asTabs) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const from = Math.max(0, index);
    const next = (from + (e.key === "ArrowRight" ? 1 : -1) + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div className="tc-seg" role={asTabs ? "tablist" : "group"} aria-label={label} onKeyDown={onKeyDown}>
      {pill && <span className="tc-seg-pill" style={{ left: pill.left, width: pill.width }} aria-hidden="true" />}
      {options.map((option, i) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role={asTabs ? "tab" : undefined}
            aria-selected={asTabs ? selected : undefined}
            aria-pressed={asTabs ? undefined : selected}
            aria-controls={asTabs ? controls : undefined}
            tabIndex={asTabs && !selected && index >= 0 ? -1 : 0}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
