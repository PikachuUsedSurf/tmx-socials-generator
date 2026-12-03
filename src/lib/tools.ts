// The tools of TMX Content Generator: one list for the sidebar, the hub, the tool switcher and the dashboard.

export type ToolGroup = "Create" | "Data" | "Overview";
export type ToolIcon = "home" | "poster" | "captions" | "prices" | "regions" | "receipts" | "dashboard" | "screen";

export interface Tool {
  label: string;
  href: string;
  group: ToolGroup | null;
  icon: ToolIcon;
  /** What the tool makes, in one line */
  description: string;
  /** Source folder whose latest commit is the tool's "last change" */
  sourcePath?: string;
}

export const HOME: Tool = {
  label: "Home",
  href: "/",
  group: null,
  icon: "home",
  description: "Posters, captions and price tables for TMX auctions",
};

export const TOOLS: Tool[] = [
  {
    label: "Social media poster",
    href: "/social-media-poster",
    group: "Create",
    icon: "poster",
    description: "Auction posters in Kiswahili and English, 1080 × 1080 px",
    sourcePath: "src/app/social-media-poster",
  },
  {
    label: "Content generator",
    href: "/social-media-generator",
    group: "Create",
    icon: "captions",
    description: "YouTube titles and Facebook and Instagram captions",
    sourcePath: "src/components/SocialMediaTitleGenerator.tsx",
  },
  {
    label: "Screen display",
    href: "/screen-display",
    group: "Create",
    icon: "screen",
    description: "Pictures, videos, text and prices for a TV or LED board",
    sourcePath: "src/components/screen",
  },
  {
    label: "Commodity prices",
    href: "/commodity-price",
    group: "Data",
    icon: "prices",
    description: "High and low TZS/kg and weight per lot, exported as a PNG table",
    sourcePath: "src/app/commodity-price",
  },
  {
    label: "Region codes",
    href: "/region-code",
    group: "Data",
    icon: "regions",
    description: "Codes for 28 regions, from ARUS to ZANZ",
    sourcePath: "src/app/region-code",
  },
  {
    label: "Receipts",
    href: "/receipts",
    group: "Data",
    icon: "receipts",
    description: "A4 auction receipts with an invoice number, ready to print",
    sourcePath: "src/app/receipts",
  },
  {
    label: "Dashboard",
    href: "/dashboard",
    group: "Overview",
    icon: "dashboard",
    description: "Every tool and when it last changed",
    sourcePath: "src/app/dashboard",
  },
];

export const TOOL_GROUPS: ToolGroup[] = ["Create", "Data", "Overview"];

export function toolForPath(pathname: string): Tool | undefined {
  return TOOLS.find((t) => t.href === pathname);
}
