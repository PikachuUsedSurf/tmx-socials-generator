// What the screen display plays: slides in order, plus items that stay on over every slide.
// Everything here is plain data and pure functions; saving is in store.ts and media.ts.
import { CROP_NAMES_EN, CROP_TRANSLATIONS_SW, CROPS } from "@/lib/constants/crops";

/** Position and size as a percentage of the screen, so a show still fits after the screen size changes */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Entrance = "none" | "fade" | "top" | "bottom" | "left" | "right" | "zoom";
export type Scroll = "none" | "left" | "right" | "up" | "down";
export type Fit = "contain" | "cover" | "fill";
export type SlideTransition =
  | "cut"
  | "fade"
  | "push-left"
  | "push-right"
  | "push-up"
  | "push-down"
  | "zoom"
  | "wipe"
  | "circle";

interface ItemBase {
  id: string;
  name: string;
  box: Box;
  entrance: Entrance;
  /** how long the entrance takes, in seconds */
  entranceSeconds: number;
  /** seconds after the slide starts */
  startAt: number;
  /** seconds on screen; 0 keeps it until the slide ends */
  showFor: number;
}

export interface ImageItem extends ItemBase {
  type: "image";
  mediaId: string;
  fit: Fit;
}
export interface VideoItem extends ItemBase {
  type: "video";
  mediaId: string;
  fit: Fit;
  sound: boolean;
}
export interface TextItem extends ItemBase {
  type: "text";
  text: string;
  font: string;
  /** pixels on the real screen */
  size: number;
  color: string;
  /** empty for none */
  background: string;
  bold: boolean;
  italic: boolean;
  align: "left" | "center" | "right";
  scroll: Scroll;
  speed: number;
}
export interface WebItem extends ItemBase {
  type: "web";
  url: string;
  zoom: number;
}
export interface WebVideoItem extends ItemBase {
  type: "webvideo";
  url: string;
  sound: boolean;
}
export interface TickerItem extends ItemBase {
  type: "ticker";
  rows: number;
  /** text height as a percentage of the row */
  size: number;
  speed: number;
  font: string;
  bold: boolean;
  up: string;
  down: string;
  flat: string;
  background: string;
  language: "en" | "sw" | "both";
  message: string;
  messageColor: string;
  logoId: string | null;
}

export type Item = ImageItem | VideoItem | TextItem | WebItem | WebVideoItem | TickerItem;
export type ItemType = Item["type"];
export type ItemOf<T extends ItemType> = Extract<Item, { type: T }>;

export interface Slide {
  id: string;
  name: string;
  seconds: number;
  transition: SlideTransition;
  transitionSeconds: number;
  background: string;
  /** back to front */
  items: Item[];
}

export interface Price {
  id: string;
  commodity: string;
  location: string;
  code: string;
  /** TZS per kg */
  price: number;
  /** change since the last price, TZS per kg */
  change: number;
}

export interface Show {
  width: number;
  height: number;
  slides: Slide[];
  always: Item[];
  prices: Price[];
}

export const EMPTY_SHOW: Show = { width: 1920, height: 1080, slides: [], always: [], prices: [] };

/** Stands in for a slide id when the always-on items are being edited */
export const ALWAYS = "always";

export const ITEM_LABELS: Record<ItemType, string> = {
  image: "Image or GIF",
  video: "Video",
  text: "Text",
  web: "Web page",
  webvideo: "Web video",
  ticker: "Price ticker",
};

/** What an item is called in lists: its own words or address when it has them */
export function itemLabel(item: Item): string {
  if (item.type === "text") return item.text.trim() || item.name;
  if (item.type === "web" || item.type === "webvideo") return item.url.trim() || item.name;
  return item.name;
}

export const FULL: Box = { x: 0, y: 0, w: 100, h: 100 };
const STRIP: Box = { x: 0, y: 86, w: 100, h: 14 };

// randomUUID needs https or localhost, and the app may be opened over plain http on the office network
export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const ITEM_DEFAULTS: { [T in ItemType]: Omit<ItemOf<T>, "id" | "type"> } = (() => {
  const base = { box: FULL, entrance: "none", entranceSeconds: 1, startAt: 0, showFor: 0 } as const;
  return {
    image: { ...base, name: ITEM_LABELS.image, mediaId: "", fit: "contain" },
    video: { ...base, name: ITEM_LABELS.video, mediaId: "", fit: "contain", sound: false },
    text: {
      ...base,
      name: ITEM_LABELS.text,
      box: { x: 10, y: 30, w: 80, h: 40 },
      text: "Your text",
      font: "Inter",
      size: 120,
      color: "#ffffff",
      background: "",
      bold: true,
      italic: false,
      align: "center",
      scroll: "none",
      speed: 4,
    },
    web: { ...base, name: ITEM_LABELS.web, url: "", zoom: 100 },
    webvideo: { ...base, name: ITEM_LABELS.webvideo, url: "", sound: false },
    ticker: {
      ...base,
      name: ITEM_LABELS.ticker,
      box: STRIP,
      rows: 1,
      size: 62,
      speed: 4,
      font: "Arial",
      bold: false,
      up: "#00ff00",
      down: "#ff0000",
      flat: "#ffffff",
      background: "#000000",
      language: "both",
      message: "",
      messageColor: "#ffffff",
      logoId: null,
    },
  };
})();

export function newItem<T extends ItemType>(type: T, fields: Partial<ItemOf<T>> = {}): ItemOf<T> {
  return { ...ITEM_DEFAULTS[type], ...fields, id: newId(), type } as unknown as ItemOf<T>;
}

/** A new slide around one item. A ticker on its own slide fills the screen with three rows. */
export function newSlide(item: Item, seconds = 10): Slide {
  const first: Item = item.type === "ticker" ? { ...item, box: FULL, rows: 3 } : item;
  return {
    id: newId(),
    name: item.name,
    seconds,
    transition: "fade",
    transitionSeconds: 0.8,
    background: "#000000",
    items: [first],
  };
}

/** Equal areas that together fill the screen */
export function tile(count: number): Box[] {
  const columns = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / columns);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = row === rows - 1 ? count - columns * (rows - 1) : columns;
    return { x: ((i % columns) * 100) / inRow, y: (row * 100) / rows, w: 100 / inRow, h: 100 / rows };
  });
}

const sameBox = (a: Box, b: Box) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.w - b.w) + Math.abs(a.h - b.h) < 0.1;

/** Pictures, videos and pages share the screen; text and tickers sit in front of them */
const fillsScreen = (item: Item) => item.type !== "text" && item.type !== "ticker";

/**
 * Adds an item where it can be seen. Pictures, videos and pages split the screen evenly, unless
 * someone has already arranged them by hand: then the new one goes in the middle and nothing else moves.
 */
export function placeItem(items: Item[], item: Item): Item[] {
  if (!fillsScreen(item)) return [...items, item];
  const others = items.filter(fillsScreen);
  const before = tile(others.length);
  const arranged = others.some((o, i) => !sameBox(o.box, before[i]));
  const boxes = tile(others.length + 1);
  const spot = arranged ? { x: 25, y: 25, w: 50, h: 50 } : boxes[others.length];
  const behind = items.findLastIndex(fillsScreen) + 1;
  let n = 0;
  const kept = items.map((o) => (arranged || !fillsScreen(o) ? o : { ...o, box: boxes[n++] }));
  return [...kept.slice(0, behind), { ...item, box: spot }, ...kept.slice(behind)];
}

/** Always-on items start out of the way: a ticker along the bottom, text along the top, the rest in a corner */
export function placeAlways(items: Item[], item: Item): Item[] {
  if (item.type === "ticker") return [...items, item];
  if (item.type === "text") {
    return [...items, { ...item, box: { x: 0, y: 0, w: 100, h: 12 }, size: 72, scroll: "left" }];
  }
  return [...items, { ...item, box: { x: 80, y: 4, w: 17, h: 17 } }];
}

export function itemsOf(show: Show, holder: string): Item[] {
  return holder === ALWAYS ? show.always : (show.slides.find((s) => s.id === holder)?.items ?? []);
}

export function editItems(show: Show, holder: string, edit: (items: Item[]) => Item[]): Show {
  if (holder === ALWAYS) return { ...show, always: edit(show.always) };
  return { ...show, slides: show.slides.map((s) => (s.id === holder ? { ...s, items: edit(s.items) } : s)) };
}

export function moveBy<T extends { id: string }>(list: T[], id: string, by: number): T[] {
  const from = list.findIndex((x) => x.id === id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Ids of every saved file the show still uses */
export function usedMedia(show: Show): Set<string> {
  const used = new Set<string>();
  for (const item of [...show.always, ...show.slides.flatMap((s) => s.items)]) {
    if (item.type === "image" || item.type === "video") used.add(item.mediaId);
    if (item.type === "ticker" && item.logoId) used.add(item.logoId);
  }
  return used;
}

// ---------- playing ----------

export interface Position {
  slideId: string;
  elapsed: number;
}

/** Where playback is `seconds` later; the last slide leads back to the first */
export function advance(slides: Slide[], at: Position, seconds: number): Position {
  const i = slides.findIndex((s) => s.id === at.slideId);
  if (i < 0) return { slideId: slides[0]?.id ?? "", elapsed: 0 };
  const elapsed = at.elapsed + seconds;
  if (elapsed < slides[i].seconds) return { slideId: at.slideId, elapsed };
  return { slideId: slides[(i + 1) % slides.length].id, elapsed: 0 };
}

export function isOnScreen(item: Item, elapsed: number): boolean {
  return elapsed >= item.startAt && (item.showFor === 0 || elapsed < item.startAt + item.showFor);
}

// ---------- web addresses ----------

/** A full http(s) address, or null when it isn't one. "tmx.co.tz" becomes "https://tmx.co.tz/". */
export function webAddress(input: string): string | null {
  const text = input.trim();
  if (!text) return null;
  try {
    return new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`).href;
  } catch {
    return null;
  }
}

export type WebVideo = { kind: "youtube"; id: string } | { kind: "vimeo"; id: string; key: string | null } | { kind: "file"; src: string };

/** Works out how to play a video link, or null when the link isn't a video we can play */
export function webVideo(input: string): WebVideo | null {
  const href = webAddress(input);
  if (!href) return null;
  const url = new URL(href);
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  if (host === "youtu.be" || host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1)
        : (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]);
    return id && /^[\w-]{11}$/.test(id) ? { kind: "youtube", id } : null;
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = url.pathname.match(/\/(\d+)(?:\/(\w+))?/);
    return match ? { kind: "vimeo", id: match[1], key: match[2] ?? url.searchParams.get("h") } : null;
  }
  return /\.(mp4|m4v|webm|ogv|mov)$/i.test(url.pathname) ? { kind: "file", src: href } : null;
}

// ---------- ticker ----------

const cropKey = (name: string) => name.toUpperCase().replace(/[^A-Z]/g, "").replace(/S$/, "");
const SWAHILI = new Map<string, string>([
  ...CROPS.flatMap((crop): [string, string][] => [
    [cropKey(crop), CROP_TRANSLATIONS_SW[crop]],
    [cropKey(CROP_NAMES_EN[crop]), CROP_TRANSLATIONS_SW[crop]],
  ]),
  ["SOYBEAN", CROP_TRANSLATIONS_SW.SOYA],
]);

export interface TickerPiece {
  text: string;
  color: string;
  trend: -1 | 0 | 1;
  /** the logo is drawn before this piece */
  logo: boolean;
}

/** One full pass of the ticker: every price, then the message, once per language */
export function tickerPieces(item: TickerItem, prices: Price[]): TickerPiece[] {
  // a row that is still being typed stays off the screen
  const ready = prices.filter((p) => p.commodity.trim() && p.price > 0);
  const languages = item.language === "both" ? (["en", "sw"] as const) : [item.language];
  return languages.flatMap((language) => {
    const pieces = ready.map((p): TickerPiece => {
      const crop = language === "sw" ? (SWAHILI.get(cropKey(p.commodity)) ?? p.commodity) : p.commodity;
      const name = [crop, p.location, p.code].map((s) => s.trim()).filter(Boolean).join("-").toUpperCase();
      const trend = p.change > 0 ? 1 : p.change < 0 ? -1 : 0;
      return {
        text: `${name}: ${p.price.toLocaleString("en-US")}`,
        color: trend > 0 ? item.up : trend < 0 ? item.down : item.flat,
        trend,
        logo: false,
      };
    });
    if (item.message.trim() || item.logoId) {
      pieces.push({ text: item.message.trim(), color: item.messageColor, trend: 0, logo: item.logoId !== null });
    }
    return pieces;
  });
}
