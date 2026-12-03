"use client";

import { useId, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { FULL, type Box, type Entrance, type Fit, type Item, type Scroll, type Show, type TextItem, type TickerItem } from "@/lib/screen/show";
import { AddressField, ColorField, NumberField, SelectField, TextField, Toggle } from "./fields";

const FONTS = Object.fromEntries(
  [
    "Inter", "Arial", "Arial Black", "Calibri", "Cambria", "Consolas", "Courier New", "Georgia",
    "Impact", "Segoe UI", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana",
  ].map((font) => [font, font]),
);

const FITS: Record<Fit, string> = {
  contain: "Show all of it",
  cover: "Fill and crop",
  fill: "Stretch to fill",
};

const ENTRANCES: Record<Entrance, string> = {
  none: "Just appears",
  fade: "Fades in",
  top: "Rolls in from the top",
  bottom: "Rolls in from the bottom",
  left: "Rolls in from the left",
  right: "Rolls in from the right",
  zoom: "Zooms in",
};

const SCROLLS: Record<Scroll, string> = {
  none: "Stays still",
  left: "Keeps moving left",
  right: "Keeps moving right",
  up: "Keeps moving up",
  down: "Keeps moving down",
};

const PLACES: { label: string; box: Box }[] = [
  { label: "Full screen", box: FULL },
  { label: "Left half", box: { x: 0, y: 0, w: 50, h: 100 } },
  { label: "Right half", box: { x: 50, y: 0, w: 50, h: 100 } },
  { label: "Top half", box: { x: 0, y: 0, w: 100, h: 50 } },
  { label: "Bottom half", box: { x: 0, y: 50, w: 100, h: 50 } },
  { label: "Centre", box: { x: 20, y: 20, w: 60, h: 60 } },
  { label: "Strip on top", box: { x: 0, y: 0, w: 100, h: 14 } },
  { label: "Strip below", box: { x: 0, y: 86, w: 100, h: 14 } },
];

/** Moving text crosses the whole screen unless its box is made smaller afterwards */
function crossing(scroll: Scroll): Partial<Box> {
  if (scroll === "none") return {};
  return scroll === "left" || scroll === "right" ? { x: 0, w: 100 } : { y: 0, h: 100 };
}

type Edit<T extends Item> = (fields: Partial<T>) => void;

function TextSettings({ item, edit }: { item: TextItem; edit: Edit<TextItem> }) {
  const id = useId();
  return (
    <>
      <div className="tc-field tc-screen-wide">
        <label htmlFor={id}>Text</label>
        <Textarea id={id} rows={2} value={item.text} onChange={(e) => edit({ text: e.target.value })} />
      </div>
      <SelectField label="Font" value={item.font} options={FONTS} onChange={(font) => edit({ font })} />
      <NumberField label="Text size (px)" min={8} max={2000} value={item.size} onChange={(size) => edit({ size })} />
      <SelectField label="Align" value={item.align} options={{ left: "Left", center: "Centre", right: "Right" }} onChange={(align) => edit({ align })} />
      <ColorField label="Text colour" value={item.color} onChange={(color) => edit({ color })} />
      {item.background && <ColorField label="Background colour" value={item.background} onChange={(background) => edit({ background })} />}
      <SelectField label="Movement" value={item.scroll} options={SCROLLS} onChange={(scroll) => edit({ scroll, box: { ...item.box, ...crossing(scroll) } })} />
      {item.scroll !== "none" && <NumberField label="Speed (1 to 20)" min={1} max={20} value={item.speed} onChange={(speed) => edit({ speed })} />}
      <div className="tc-chips tc-screen-wide">
        <Toggle label="Bold" pressed={item.bold} onChange={(bold) => edit({ bold })} />
        <Toggle label="Italic" pressed={item.italic} onChange={(italic) => edit({ italic })} />
        <Toggle label="Background" pressed={item.background !== ""} onChange={(on) => edit({ background: on ? "#000000" : "" })} />
      </div>
    </>
  );
}

function TickerSettings({ item, edit, onLogo }: { item: TickerItem; edit: Edit<TickerItem>; onLogo: (file: File) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <>
      <NumberField label="Rows" min={1} max={10} value={item.rows} onChange={(rows) => edit({ rows: Math.round(rows) })} />
      <NumberField label="Speed (1 to 20)" min={1} max={20} value={item.speed} onChange={(speed) => edit({ speed })} />
      <NumberField label="Text height (% of row)" min={10} max={100} value={item.size} onChange={(size) => edit({ size })} />
      <SelectField label="Font" value={item.font} options={FONTS} onChange={(font) => edit({ font })} />
      <SelectField
        label="Language"
        value={item.language}
        options={{ both: "English, then Swahili", en: "English", sw: "Swahili" }}
        onChange={(language) => edit({ language })}
      />
      <ColorField label="Price up" value={item.up} onChange={(up) => edit({ up })} />
      <ColorField label="Price down" value={item.down} onChange={(down) => edit({ down })} />
      <ColorField label="No change" value={item.flat} onChange={(flat) => edit({ flat })} />
      <ColorField label="Background" value={item.background} onChange={(background) => edit({ background })} />
      <TextField label="Message after the prices" placeholder="Karibu TMX" value={item.message} onChange={(message) => edit({ message })} />
      <ColorField label="Message colour" value={item.messageColor} onChange={(messageColor) => edit({ messageColor })} />
      <div className="tc-field">
        <span className="tc-label">Message logo</span>
        <input
          ref={picker}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onLogo(file);
          }}
        />
        <button type="button" className="tc-btn" onClick={() => (item.logoId ? edit({ logoId: null }) : picker.current?.click())}>
          {item.logoId ? "Remove logo" : "Choose logo"}
        </button>
      </div>
      <div className="tc-chips tc-screen-wide">
        <Toggle label="Bold" pressed={item.bold} onChange={(bold) => edit({ bold })} />
      </div>
    </>
  );
}

/** Everything that can be changed about one item */
export function ItemSettings({
  item,
  show,
  always,
  onChange,
  onLogo,
}: {
  item: Item;
  show: Show;
  always: boolean;
  onChange: (fields: Partial<Item>) => void;
  onLogo: (file: File) => void;
}) {
  const edit = onChange as (fields: Record<string, unknown>) => void;
  const { box } = item;
  const place = (fields: Partial<Box>) => edit({ box: { ...box, ...fields } });
  const across = show.width / 100;
  const down = show.height / 100;
  return (
    <>
      <div className="tc-screen-fields">
        {(item.type === "image" || item.type === "video") && (
          <SelectField label="How it fits" value={item.fit} options={FITS} onChange={(fit) => edit({ fit })} />
        )}
        {item.type === "text" && <TextSettings item={item} edit={edit} />}
        {item.type === "ticker" && <TickerSettings item={item} edit={edit} onLogo={onLogo} />}
        {item.type === "web" && (
          <>
            <AddressField
              label="Web address"
              placeholder="www.tmx.co.tz"
              value={item.url}
              onChange={(url) => edit({ url })}
              hint="If the screen stays blank, that website doesn't allow itself to be shown inside another page."
            />
            <NumberField label="Zoom (%)" min={25} max={400} step={5} value={item.zoom} onChange={(zoom) => edit({ zoom })} />
          </>
        )}
        {item.type === "webvideo" && (
          <AddressField
            label="Video link"
            placeholder="https://www.youtube.com/watch?v=…"
            value={item.url}
            onChange={(url) => edit({ url })}
            hint="YouTube, Vimeo, or a link that ends in .mp4"
          />
        )}
        {(item.type === "video" || item.type === "webvideo") && (
          <div className="tc-chips tc-screen-wide">
            <Toggle label="Play sound on the display" pressed={item.sound} onChange={(sound) => edit({ sound })} />
          </div>
        )}
      </div>

      <section className="tc-screen-group" aria-labelledby="screen-place">
        <h3 id="screen-place">Size and position</h3>
        <div className="tc-chips">
          {PLACES.map(({ label, box: target }) => (
            <button
              key={label}
              type="button"
              className="tc-chip"
              aria-pressed={(Object.keys(target) as (keyof Box)[]).every((key) => Math.abs(target[key] - box[key]) < 0.1)}
              onClick={() => edit({ box: target })}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="tc-screen-fields">
          <NumberField label="Width (px)" min={10} max={show.width * 4} value={Math.round(box.w * across)} onChange={(w) => place({ w: w / across })} />
          <NumberField label="Height (px)" min={10} max={show.height * 4} value={Math.round(box.h * down)} onChange={(h) => place({ h: h / down })} />
          <NumberField label="From left (px)" min={-show.width * 4} max={show.width} value={Math.round(box.x * across)} onChange={(x) => place({ x: x / across })} />
          <NumberField label="From top (px)" min={-show.height * 4} max={show.height} value={Math.round(box.y * down)} onChange={(y) => place({ y: y / down })} />
        </div>
      </section>

      <section className="tc-screen-group" aria-labelledby="screen-timing">
        <h3 id="screen-timing">{always ? "How it appears" : "How and when it appears"}</h3>
        <div className="tc-screen-fields">
          <SelectField label="Entrance" value={item.entrance} options={ENTRANCES} onChange={(entrance) => edit({ entrance })} />
          {item.entrance !== "none" && (
            <NumberField label="Entrance takes (seconds)" min={0.1} max={60} step={0.1} value={item.entranceSeconds} onChange={(entranceSeconds) => edit({ entranceSeconds })} />
          )}
          {!always && (
            <>
              <NumberField label="Appears after (seconds)" min={0} max={86_400} step={0.5} value={item.startAt} onChange={(startAt) => edit({ startAt })} />
              <NumberField label="Stays for (seconds, 0 = to the end)" min={0} max={86_400} step={0.5} value={item.showFor} onChange={(showFor) => edit({ showFor })} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
