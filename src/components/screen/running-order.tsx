"use client";

import { useEffect, useRef } from "react";
import { Reorder } from "framer-motion";
import { Pin } from "lucide-react";
import { ALWAYS, itemLabel, type Item, type Show, type Slide } from "@/lib/screen/show";
import { useMediaUrl } from "@/lib/screen/media";
import { ITEM_ICONS } from "./add-menu";

const THUMB = 64;

function ThumbItem({ item, scale }: { item: Item; scale: number }) {
  const url = useMediaUrl(item.type === "image" || item.type === "video" ? item.mediaId : null);
  const Icon = ITEM_ICONS[item.type];
  if (item.type === "image" && url) return <img src={url} alt="" style={{ objectFit: item.fit }} />;
  if (item.type === "video" && url) return <video src={url} muted preload="metadata" style={{ objectFit: item.fit }} />;
  if (item.type === "text") {
    return (
      <span
        style={{
          color: item.color,
          background: item.background || undefined,
          fontSize: item.size * scale,
          fontWeight: item.bold ? 700 : 400,
        }}
      >
        {item.text}
      </span>
    );
  }
  return <Icon aria-hidden="true" />;
}

function Thumb({ slide, show }: { slide: Slide; show: Show }) {
  const scale = THUMB / show.height;
  return (
    <span className="tc-screen-thumb" aria-hidden="true">
      <span style={{ width: Math.min(show.width * scale, 320), height: THUMB, background: slide.background }}>
        {slide.items.map((item) => (
          <span
            key={item.id}
            className="tc-screen-thumb-item"
            style={{ left: `${item.box.x}%`, top: `${item.box.y}%`, width: `${item.box.w}%`, height: `${item.box.h}%` }}
          >
            <ThumbItem item={item} scale={scale} />
          </span>
        ))}
      </span>
    </span>
  );
}

export const formatSeconds = (seconds: number) => {
  const whole = Math.round(seconds);
  if (whole < 60) return `${whole} s`;
  return whole % 60 ? `${Math.floor(whole / 60)} min ${whole % 60} s` : `${whole / 60} min`;
};

/** Longer slides get wider cards, up to a point */
const cardWidth = (seconds: number) => Math.min(320, 136 + Math.max(0, seconds - 10) * 3);

/** The slides in playing order, and under them the track of items that never leave the screen */
export function RunningOrder({
  show,
  selected,
  nowPlaying,
  progress,
  onSelect,
  onReorder,
}: {
  show: Show;
  selected: string;
  nowPlaying: string | null;
  /** 0 to 1 through the slide being shown */
  progress: number;
  onSelect: (holder: string) => void;
  onReorder: (slides: Slide[]) => void;
}) {
  const list = useRef<HTMLOListElement>(null);

  // brings the selected slide into view sideways, without moving the page
  useEffect(() => {
    const card = list.current?.querySelector('[data-selected="true"]');
    if (!list.current || !card) return;
    const row = list.current.getBoundingClientRect();
    const { left, right } = card.getBoundingClientRect();
    const margin = 24;
    if (left < row.left) list.current.scrollLeft += left - row.left - margin;
    else if (right > row.right) list.current.scrollLeft += right - row.right + margin;
  }, [selected]);

  return (
    <>
      <Reorder.Group ref={list} as="ol" axis="x" values={show.slides} onReorder={onReorder} className="tc-screen-order" layoutScroll>
        {show.slides.map((slide, i) => (
          <Reorder.Item
            key={slide.id}
            value={slide}
            className="tc-screen-slide"
            data-selected={slide.id === selected}
            style={{ width: cardWidth(slide.seconds) }}
          >
            <button
              type="button"
              aria-pressed={slide.id === selected}
              aria-label={`Slide ${i + 1}, ${slide.name}, ${formatSeconds(slide.seconds)}`}
              onClick={() => onSelect(slide.id)}
            >
              <Thumb slide={slide} show={show} />
              <span className="tc-screen-slide-text">
                <span className="tc-list-title">{slide.name}</span>
                <span className="tc-list-meta tc-num">{formatSeconds(slide.seconds)}</span>
              </span>
              {slide.id === nowPlaying && <span className="tc-screen-progress" style={{ transform: `scaleX(${progress})` }} />}
            </button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
      <button type="button" className="tc-screen-always" aria-pressed={selected === ALWAYS} onClick={() => onSelect(ALWAYS)}>
        <Pin aria-hidden="true" />
        <span className="tc-list-title">Always on</span>
        <span className="tc-list-meta">
          {show.always.length > 0 ? show.always.map(itemLabel).join(", ") : "Stays up over every slide, like a price ticker or a logo"}
        </span>
      </button>
    </>
  );
}
