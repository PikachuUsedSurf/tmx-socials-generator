"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { Search } from "lucide-react";
import { HOME, TOOLS, type Tool } from "@/lib/tools";
import { TOOL_ICONS } from "./icons";

const ALL: Tool[] = [HOME, ...TOOLS];

function matches(tool: Tool, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return `${tool.label} ${tool.description} ${tool.group ?? ""}`.toLowerCase().includes(q);
}

export function CommandMenu({
  open,
  onOpenChange,
  returnTo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** the element focused before the switcher opened; focus goes back to it on close */
  returnTo: React.RefObject<HTMLElement | null>;
}) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => ALL.filter((t) => matches(t, query)), [query]);
  // With no match the dialog says so and still lists every tool below it
  const shown = results.length > 0 ? results : ALL;

  useEffect(() => {
    if (!open) {
      setQuery("");
      setActive(0);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (tool: Tool) => {
    onOpenChange(false);
    router.push(tool.href);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + shown.length) % shown.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const tool = shown[active];
      if (tool) go(tool);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="tc-scrim" />
        <Dialog.Content
          className="tc-dialog"
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            if (returnTo.current?.isConnected && returnTo.current !== document.body) {
              e.preventDefault();
              returnTo.current.focus();
            }
          }}
        >
          <Dialog.Title className="tc-sr">Find a tool</Dialog.Title>
          <div className="tc-dialog-input">
            <Search aria-hidden="true" />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={`${listId}-${active}`}
              aria-label="Find a tool"
              placeholder="Find a tool"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
            />
          </div>
          {results.length === 0 && (
            <p className="tc-dialog-empty" role="status">
              No tool called “{query.trim()}”.
            </p>
          )}
          <div className="tc-dialog-list" role="listbox" id={listId} ref={listRef} aria-label="Tools">
            {shown.map((tool, index) => {
              const Icon = TOOL_ICONS[tool.icon];
              return (
                <div
                  key={tool.href}
                  id={`${listId}-${index}`}
                  role="option"
                  data-index={index}
                  aria-selected={index === active}
                  className="tc-option"
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(tool)}
                >
                  <Icon aria-hidden="true" />
                  <span>{tool.label}</span>
                  <span className="tc-option-desc tc-hide-compact">{tool.description}</span>
                </div>
              );
            })}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
