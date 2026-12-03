"use client";

import { useRef } from "react";
import { ChartNoAxesCombined, Film, Globe, Image as ImageIcon, MonitorPlay, Plus, Type, type LucideIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ITEM_LABELS, type ItemType } from "@/lib/screen/show";

export const ITEM_ICONS: Record<ItemType, LucideIcon> = {
  image: ImageIcon,
  video: Film,
  text: Type,
  web: Globe,
  webvideo: MonitorPlay,
  ticker: ChartNoAxesCombined,
};

export type AddedItem = Exclude<ItemType, "image" | "video">;

/** The kinds of content, as a menu. Pictures and videos open the file picker and take several files at once. */
export function AddMenu({
  label,
  onAdd,
  onFiles,
  className = "tc-btn",
}: {
  label: string;
  onAdd: (type: AddedItem) => void;
  onFiles: (files: File[]) => void;
  className?: string;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const choose = (type: ItemType) => {
    if (type !== "image" && type !== "video") {
      onAdd(type);
    } else if (picker.current) {
      picker.current.accept = `${type}/*`;
      picker.current.click();
    }
  };
  return (
    <>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          // lets the same file be picked again
          e.target.value = "";
          if (files.length > 0) onFiles(files);
        }}
      />
      <DropdownMenu>
        <DropdownMenuTrigger className={className}>
          <Plus aria-hidden="true" />
          {label}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {(Object.keys(ITEM_LABELS) as ItemType[]).map((type) => {
            const Icon = ITEM_ICONS[type];
            return (
              <DropdownMenuItem key={type} className="min-h-11 pr-6" onSelect={() => choose(type)}>
                <Icon aria-hidden="true" />
                {ITEM_LABELS[type]}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
