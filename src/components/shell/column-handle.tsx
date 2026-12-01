"use client";

import { useRef } from "react";

/**
 * A vertical drag handle that sits in the gutter between two columns.
 * Drag with the mouse or a finger, use the arrow keys (Shift for bigger steps),
 * or double-click / press Home to go back to the default width.
 */
export function ColumnHandle({
  label,
  value,
  min,
  max,
  direction,
  onResize,
  onReset,
}: {
  label: string;
  /** the width of the column this handle controls */
  value: number;
  min: number;
  max: number;
  /** 1 when dragging right widens the column (the left column), -1 when it narrows it (the right column) */
  direction: 1 | -1;
  onResize: (width: number) => void;
  onReset: () => void;
}) {
  const start = useRef<{ x: number; width: number } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, width: value };
    document.body.classList.add("tc-resizing");
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    onResize(start.current.width + direction * (e.clientX - start.current.x));
  };

  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    start.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    document.body.classList.remove("tc-resizing");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 48 : 16;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      onResize(value - direction * step);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      onResize(value + direction * step);
    } else if (e.key === "Home") {
      e.preventDefault();
      onReset();
    }
  };

  return (
    <div
      className="tc-col-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      title={`${label}. Drag, or use the arrow keys. Double-click to reset.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
    />
  );
}
