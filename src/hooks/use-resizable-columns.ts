"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface ColumnSizes {
  left: number;
  right: number;
}

export interface ColumnLimits {
  left: { min: number; max: number };
  right: { min: number; max: number };
  /** the middle column never gets narrower than this */
  middleMin: number;
  /** the gutter that holds each handle */
  gutter: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Side-column widths for a three-column workspace, saved per browser under `storageKey`.
 * The middle column takes whatever is left, and never drops below `middleMin`.
 */
export function useResizableColumns(storageKey: string, defaults: ColumnSizes, limits: ColumnLimits) {
  const [sizes, setSizes] = useState<ColumnSizes>(defaults);
  const containerRef = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  // read the saved widths once the browser is available
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<ColumnSizes>;
        setSizes({
          left: clamp(Number(saved.left) || defaults.left, limits.left.min, limits.left.max),
          right: clamp(Number(saved.right) || defaults.right, limits.right.min, limits.right.max),
        });
      }
    } catch {
      /* unreadable or blocked storage: keep the defaults */
    }
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  // save after every change, once the saved value has been read
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(sizes));
    } catch {
      /* not persisted */
    }
  }, [sizes, storageKey]);

  /** Set one side, keeping both sides inside their limits and the middle at least middleMin */
  const resize = useCallback(
    (side: keyof ColumnSizes, width: number) => {
      setSizes((prev) => {
        const total = containerRef.current?.clientWidth ?? Infinity;
        const other = side === "left" ? prev.right : prev.left;
        const room = total - other - limits.middleMin - 2 * limits.gutter;
        const max = Math.min(limits[side].max, room);
        const next = clamp(Math.round(width), limits[side].min, Math.max(limits[side].min, max));
        return next === prev[side] ? prev : { ...prev, [side]: next };
      });
    },
    [limits],
  );

  const reset = useCallback((side: keyof ColumnSizes) => resize(side, defaults[side]), [resize, defaults]);

  return { sizes, resize, reset, containerRef };
}
