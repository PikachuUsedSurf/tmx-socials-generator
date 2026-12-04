"use client";

import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { TOOL_ICONS } from "@/components/shell/icons";
import { useShell } from "@/components/shell/app-shell";

export function DataTools({ className }: { className?: string }) {
  const { openToolSwitcher } = useShell();
  const tools = TOOLS.filter((t) => t.group !== "Create");
  return (
    <section className={`tc-card ${className ?? ""}`} data-guide="data-tools" aria-labelledby="data-tools-title">
      <div className="tc-card-head">
        <h2 id="data-tools-title">Data tools</h2>
      </div>
      <div className="tc-list">
        {tools.map((tool) => {
          const Icon = TOOL_ICONS[tool.icon];
          return (
            <Link key={tool.href} href={tool.href} className="tc-list-row">
              <Icon aria-hidden="true" />
              <span className="tc-list-main">
                <span className="tc-list-title">{tool.label}</span>
                <span className="tc-list-meta">{tool.description}</span>
              </span>
              <ChevronRight className="tc-chevron" aria-hidden="true" />
            </Link>
          );
        })}
        <button type="button" className="tc-list-row" onClick={openToolSwitcher}>
          <Search aria-hidden="true" />
          <span className="tc-list-main">
            <span className="tc-list-title">Find any tool</span>
            <span className="tc-list-meta">Every tool in one search</span>
          </span>
          <kbd className="tc-pill">Ctrl K</kbd>
        </button>
      </div>
    </section>
  );
}
