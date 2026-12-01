"use client";

import { ArrowUp } from "lucide-react";

export type SortDir = "asc" | "desc";

/** A sortable column header: a sort glyph on the active column only, aria-sort on the th */
export function SortHeader({
  label,
  active,
  dir,
  onSort,
  align = "left",
  className,
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onSort: () => void;
  align?: "left" | "right";
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={`${align === "right" ? "n" : ""} ${className ?? ""}`}
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <button type="button" className="tc-sort tc-th-hit" data-dir={active ? dir : undefined} onClick={onSort}>
        {label}
        {active && <ArrowUp aria-hidden="true" />}
      </button>
    </th>
  );
}

export const ROW_TRANSITION = { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number] };
