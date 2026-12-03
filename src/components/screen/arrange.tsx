"use client";

import { useRef } from "react";
import type { Box, Item } from "@/lib/screen/show";

const MIN = 4;
const SNAP = 1.2;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Moves an edge onto a nearby line: the sides and the middle of the screen */
const snap = (v: number) => [0, 50, 100].find((line) => Math.abs(line - v) < SNAP) ?? v;

function moved(box: Box, dx: number, dy: number): Box {
  const along = (start: number, size: number) => {
    for (const anchor of [0, size / 2, size]) {
      const at = snap(start + anchor);
      if (at !== start + anchor) return at - anchor;
    }
    return start;
  };
  return {
    ...box,
    x: clamp(along(box.x + dx, box.w), MIN - box.w, 100 - MIN),
    y: clamp(along(box.y + dy, box.h), MIN - box.h, 100 - MIN),
  };
}

function resized(box: Box, dx: number, dy: number): Box {
  return {
    ...box,
    w: Math.max(MIN, snap(box.x + box.w + dx) - box.x),
    h: Math.max(MIN, snap(box.y + box.h + dy) - box.y),
  };
}

/** Frames over the stage: click to select, drag to move, drag the corner to resize, arrow keys to nudge */
export function Arrange({
  items,
  selectedId,
  onSelect,
  onChange,
}: {
  items: Item[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onChange: (id: string, box: Box) => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; box: Box; edit: typeof moved } | null>(null);

  const start = (e: React.PointerEvent<HTMLElement>, item: Item, edit: typeof moved) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    onSelect(item.id);
    drag.current = { x: e.clientX, y: e.clientY, box: item.box, edit };
  };
  const move = (e: React.PointerEvent, item: Item) => {
    const from = drag.current;
    const area = layer.current?.getBoundingClientRect();
    if (!from || !area) return;
    e.stopPropagation();
    const dx = ((e.clientX - from.x) / area.width) * 100;
    const dy = ((e.clientY - from.y) / area.height) * 100;
    // a click that wobbles a pixel or two isn't a move
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 3) onChange(item.id, from.edit(from.box, dx, dy));
  };
  const end = () => {
    drag.current = null;
  };

  return (
    <div ref={layer} className="tc-screen-arrange">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="tc-screen-box"
          aria-pressed={item.id === selectedId}
          aria-label={`${item.name}. Drag or use the arrow keys to move.`}
          style={{ left: `${item.box.x}%`, top: `${item.box.y}%`, width: `${item.box.w}%`, height: `${item.box.h}%` }}
          onClick={() => onSelect(item.id)}
          onPointerDown={(e) => start(e, item, moved)}
          onPointerMove={(e) => move(e, item)}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(e) => {
            const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (!by) return;
            e.preventDefault();
            // past the snapping distance, or a nudge would be pulled straight back
            onChange(item.id, { ...item.box, x: item.box.x + by[0], y: item.box.y + by[1] });
          }}
        >
          {item.id === selectedId && (
            <span
              className="tc-screen-handle"
              onPointerDown={(e) => start(e, item, resized)}
              onPointerMove={(e) => move(e, item)}
              onPointerUp={end}
              onPointerCancel={end}
            />
          )}
        </button>
      ))}
    </div>
  );
}
