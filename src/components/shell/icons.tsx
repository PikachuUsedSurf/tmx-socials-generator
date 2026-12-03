import {
  House,
  Image,
  LayoutDashboard,
  MapPin,
  MonitorPlay,
  ReceiptText,
  Table2,
  Type,
  type LucideIcon,
} from "lucide-react";
import type { ToolIcon } from "@/lib/tools";

export const TOOL_ICONS: Record<ToolIcon, LucideIcon> = {
  home: House,
  poster: Image,
  captions: Type,
  prices: Table2,
  regions: MapPin,
  receipts: ReceiptText,
  dashboard: LayoutDashboard,
  screen: MonitorPlay,
};

/** The product mark: the maize cob from the TMX PLC logo, drawn in the accent (public/images/maize-mark.svg) */
export function MaizeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <g fill="currentColor">
        <rect x="10.4" y="2.2" width="3.2" height="2.2" rx="1.1" />
        <rect x="8.6" y="5.2" width="3" height="2.2" rx="1.1" />
        <rect x="12.4" y="5.2" width="3" height="2.2" rx="1.1" />
        <rect x="8.2" y="8.2" width="3.2" height="2.2" rx="1.1" />
        <rect x="12.6" y="8.2" width="3.2" height="2.2" rx="1.1" />
        <rect x="8.6" y="11.2" width="3" height="2.2" rx="1.1" />
        <rect x="12.4" y="11.2" width="3" height="2.2" rx="1.1" />
        <rect x="10.4" y="14.2" width="3.2" height="2.2" rx="1.1" />
      </g>
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 7.5C5 11.5 6.8 16 12 18.6" />
        <path d="M17.5 7.5C19 11.5 17.2 16 12 18.6" />
        <path d="M12 18.6V22" />
      </g>
    </svg>
  );
}
