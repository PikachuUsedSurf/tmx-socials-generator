"use client";

import { useEffect, useRef, useState } from "react";
import { CircleAlert, Maximize, MonitorUp, Pause, Play, Ratio, SkipBack, SkipForward } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToastAction } from "@/components/ui/toast";
import { toast } from "@/hooks/use-toast";
import { inspectFile, removeUnusedMedia, saveMedia } from "@/lib/screen/media";
import {
  ALWAYS,
  ITEM_LABELS,
  editItems,
  itemLabel,
  itemsOf,
  moveBy,
  newItem,
  newSlide,
  placeAlways,
  placeItem,
  usedMedia,
  type Item,
  type Show,
  type Slide,
} from "@/lib/screen/show";
import { getShow, updateShow, useSaveFailed } from "@/lib/screen/store";
import { AddMenu } from "./add-menu";
import { Arrange } from "./arrange";
import { NumberField } from "./fields";
import { HolderPanel } from "./holder-panel";
import { ItemSettings } from "./item-settings";
import { PriceList } from "./price-list";
import { RunningOrder, formatSeconds } from "./running-order";
import { Stage } from "./stage";
import { usePlayer, useStayAwake } from "./use-player";

const SCREENS = [
  { label: "Landscape", width: 1920, height: 1080 },
  { label: "Portrait", width: 1080, height: 1920 },
  { label: "Wide banner", width: 1920, height: 360 },
];

const putBack = <T,>(list: T[], index: number, value: T) => [...list.slice(0, index), value, ...list.slice(index)];

export function Editor({ show }: { show: Show }) {
  const { slides } = show;
  const player = usePlayer(slides);
  const saveFailed = useSaveFailed();
  const view = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);
  const [picked, setPicked] = useState<{ holder: string; item: string | null }>({ holder: "", item: null });

  // what was picked may have been deleted since, here or in another window
  const holder = picked.holder === ALWAYS || slides.some((s) => s.id === picked.holder) ? picked.holder : (slides[0]?.id ?? ALWAYS);
  const slideIndex = slides.findIndex((s) => s.id === holder);
  const slide: Slide | null = slides[slideIndex] ?? null;
  const items = itemsOf(show, holder);
  const item = items.find((i) => i.id === picked.item) ?? items.at(-1) ?? null;
  const empty = slides.length === 0 && show.always.length === 0;

  useStayAwake(full);
  useEffect(() => {
    removeUnusedMedia(usedMedia(getShow())).catch(() => {});
    const onChange = () => setFull(document.fullscreenElement !== null && document.fullscreenElement === view.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const select = (nextHolder: string, itemId: string | null = null) => {
    setPicked({ holder: nextHolder, item: itemId });
    // always-on items can be edited while the slides keep playing under them
    if (nextHolder !== ALWAYS) player.hold(nextHolder);
  };

  /** Saves a change to the selected slide and keeps it in view */
  const change = (edit: (show: Show) => Show) => {
    updateShow(edit);
    if (slide) player.hold(slide.id);
  };
  const changeItem = (id: string, fields: Partial<Item>) =>
    change((s) => editItems(s, holder, (list) => list.map((i) => (i.id === id ? ({ ...i, ...fields } as Item) : i))));
  const changeSlide = (fields: Partial<Slide>) =>
    change((s) => ({ ...s, slides: s.slides.map((x) => (x.id === holder ? { ...x, ...fields } : x)) }));

  /** Adds to a slide, to the always-on items, or as a new slide when there is no target */
  const add = (added: Item, target: string | null, seconds: number | null = null) => {
    if (target === null) {
      const created = newSlide(added, seconds ?? undefined);
      updateShow((s) => ({ ...s, slides: [...s.slides, created] }));
      select(created.id, added.id);
      return;
    }
    updateShow((s) => {
      const next = editItems(s, target, (list) => (target === ALWAYS ? placeAlways : placeItem)(list, added));
      // a slide lasts at least as long as the video on it
      return { ...next, slides: next.slides.map((x) => (x.id === target ? { ...x, seconds: Math.max(x.seconds, seconds ?? 0) } : x)) };
    });
    select(target, added.id);
  };

  const addFiles = async (files: File[], target: string | null) => {
    for (const file of files) {
      const found = await inspectFile(file);
      if (!found) {
        toast({ title: `Couldn't add ${file.name}`, description: "This browser can't show that file. Try a JPG, PNG, GIF or MP4." });
        continue;
      }
      try {
        const mediaId = await saveMedia(file);
        add(newItem(found.type, { mediaId, name: file.name.replace(/\.[^.]+$/, "") }), target, found.seconds);
      } catch {
        toast({ title: `Couldn't save ${file.name}`, description: "The browser's storage may be full. Delete some content, or use a smaller file." });
        return;
      }
    }
  };

  const setLogo = async (id: string, file: File) => {
    if ((await inspectFile(file))?.type !== "image") {
      toast({ title: `Couldn't use ${file.name}`, description: "Choose a JPG, PNG or SVG picture." });
      return;
    }
    try {
      changeItem(id, { logoId: await saveMedia(file) });
    } catch {
      toast({ title: `Couldn't save ${file.name}`, description: "The browser's storage may be full." });
    }
  };

  const undoable = (title: string, undo: () => void) =>
    toast({ title, action: <ToastAction altText="Undo" onClick={undo}>Undo</ToastAction> });

  const deleteSlide = () => {
    if (!slide) return;
    updateShow((s) => ({ ...s, slides: s.slides.filter((x) => x.id !== slide.id) }));
    undoable(`Deleted ${slide.name || "the slide"}`, () =>
      updateShow((s) => ({ ...s, slides: putBack(s.slides, slideIndex, slide) })),
    );
  };
  const deleteItem = (id: string) => {
    const at = items.findIndex((i) => i.id === id);
    const gone = items[at];
    change((s) => editItems(s, holder, (list) => list.filter((i) => i.id !== id)));
    undoable(`Deleted ${itemLabel(gone)}`, () => updateShow((s) => editItems(s, holder, (list) => putBack(list, at, gone))));
  };

  const step = (by: number) => {
    if (player.playing) player.step(by);
    else select(slides[(player.index + by + slides.length) % slides.length].id);
  };
  const togglePlay = () => {
    if (!player.playing) player.setPlaying(true);
    else if (player.slide && holder !== ALWAYS) select(player.slide.id);
    else player.setPlaying(false);
  };
  const goFull = () => {
    player.setPlaying(true);
    view.current?.requestFullscreen().catch(() => {
      toast({ title: "This browser didn't allow full screen", description: "Use Open display instead, then press F11." });
    });
  };
  const openDisplay = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const display = window.open(e.currentTarget.href, e.currentTarget.target, "popup,width=1280,height=720");
    // when the browser blocks the window, the link itself still opens the display in a tab
    if (!display) return;
    e.preventDefault();
    display.focus();
  };

  const arranging = !full && (!player.playing || holder === ALWAYS);
  const noSlides = slides.length === 0;

  return (
    <>
      <div className="tc-screen-top">
        <div ref={view} className="tc-screen-view" data-guide="screen-preview" data-full={full}>
          <Stage show={show} slide={player.slide} elapsed={player.elapsed} playing={player.playing} sound={full} editing={!full}>
            {arranging && (
              <Arrange items={items} selectedId={item?.id ?? null} onSelect={(id) => select(holder, id)} onChange={(id, box) => changeItem(id, { box })} />
            )}
            {!full && !arranging && player.slide && (
              <button type="button" className="tc-screen-stop" aria-label="Stop here and edit this slide" onClick={() => select(player.slide!.id)} />
            )}
            {empty && (
              <div className="tc-screen-start">
                <p>Nothing on the screen yet</p>
                <AddMenu label="Add content" onAdd={(type) => add(newItem(type), null)} onFiles={(files) => void addFiles(files, null)} />
              </div>
            )}
          </Stage>
        </div>

        <div className="tc-objectbar tc-screen-bar">
          <h1>Screen display</h1>
          <span className="tc-divider" aria-hidden="true" />
          <div data-guide="screen-playback" style={{ display: "flex" }}>
            <button type="button" className="tc-btn" data-variant="icon" aria-label="Previous slide" disabled={noSlides} onClick={() => step(-1)}>
              <SkipBack aria-hidden="true" />
            </button>
            <button type="button" className="tc-btn" data-variant="icon" aria-label={player.playing ? "Pause" : "Play"} disabled={empty} onClick={togglePlay}>
              {player.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            </button>
            <button type="button" className="tc-btn" data-variant="icon" aria-label="Next slide" disabled={noSlides} onClick={() => step(1)}>
              <SkipForward aria-hidden="true" />
            </button>
          </div>
          <span className="tc-list-meta tc-num">
            {!player.playing && !empty
              ? "Stopped for editing. Press play to see movement."
              : player.slide && `${player.index + 1} of ${slides.length}, ${formatSeconds(Math.max(0, player.slide.seconds - player.elapsed))} left`}
          </span>
          <span className="tc-spacer" />
          <Popover>
            <PopoverTrigger className="tc-btn tc-num" data-variant="ghost" data-guide="screen-size" aria-label={`Screen size, ${show.width} by ${show.height} pixels`}>
              <Ratio aria-hidden="true" />
              {show.width} × {show.height}
            </PopoverTrigger>
            <PopoverContent align="end">
              <div className="tc-chips">
                {SCREENS.map(({ label, width, height }) => (
                  <button
                    key={label}
                    type="button"
                    className="tc-chip"
                    aria-pressed={show.width === width && show.height === height}
                    onClick={() => updateShow((s) => ({ ...s, width, height }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="tc-screen-pair">
                <NumberField label="Width (px)" min={100} max={15_360} value={show.width} onChange={(width) => updateShow((s) => ({ ...s, width }))} />
                <NumberField label="Height (px)" min={50} max={15_360} value={show.height} onChange={(height) => updateShow((s) => ({ ...s, height }))} />
              </div>
            </PopoverContent>
          </Popover>
          <button type="button" className="tc-btn" disabled={empty} onClick={goFull}>
            <Maximize aria-hidden="true" />
            Full screen
          </button>
          <a className="tc-btn" data-variant="primary" data-guide="screen-open" href="/screen-display/play" target="tmx-screen" onClick={openDisplay} title="Opens a window to drag onto the TV or second monitor">
            <MonitorUp aria-hidden="true" />
            Open display
          </a>
        </div>
      </div>

      {saveFailed && (
        <div className="tc-error" role="alert">
          <CircleAlert aria-hidden="true" />
          <span>Your last change couldn&apos;t be saved in this browser. It will be lost when you close this page.</span>
        </div>
      )}

      <section className="tc-card" data-guide="screen-order" aria-labelledby="screen-order" hidden={empty}>
        <div className="tc-card-head">
          <h2 id="screen-order">
            Running order
            {slides.length > 0 && (
              <span className="tc-num" style={{ color: "var(--faint)", fontWeight: 400, fontSize: "var(--fs-body)" }}>
                {formatSeconds(slides.reduce((sum, s) => sum + s.seconds, 0))} in all
              </span>
            )}
          </h2>
          <AddMenu label="Add slide" onAdd={(type) => add(newItem(type), null)} onFiles={(files) => void addFiles(files, null)} />
        </div>
        <RunningOrder
          show={show}
          selected={holder}
          nowPlaying={player.slide?.id ?? null}
          progress={player.slide ? Math.min(1, player.elapsed / player.slide.seconds) : 0}
          onSelect={(next) => select(next)}
          onReorder={(next) => updateShow((s) => ({ ...s, slides: next }))}
        />
      </section>

      <div className="tc-row-3 tc-screen-panels" hidden={empty}>
        <HolderPanel
          slide={slide}
          number={slideIndex + 1}
          count={slides.length}
          items={items}
          selectedId={item?.id ?? null}
          onSlide={changeSlide}
          onMoveSlide={(by) => updateShow((s) => ({ ...s, slides: moveBy(s.slides, holder, by) }))}
          onDeleteSlide={deleteSlide}
          onSelect={(id) => select(holder, id)}
          onMoveItem={(id, by) => change((s) => editItems(s, holder, (list) => moveBy(list, id, by)))}
          onDeleteItem={deleteItem}
          onAdd={(type) => add(newItem(type), holder)}
          onFiles={(files) => void addFiles(files, holder)}
        />
        <section className="tc-card tc-span-2" data-guide="screen-item" aria-labelledby="screen-item">
          <div className="tc-card-head">
            <h2 id="screen-item">{item ? ITEM_LABELS[item.type] : "Settings"}</h2>
          </div>
          {item ? (
            // a fresh form per item, so a half-typed value never lands on the next one
            <div key={item.id}>
              <ItemSettings item={item} show={show} always={holder === ALWAYS} onChange={(fields) => changeItem(item.id, fields)} onLogo={(file) => void setLogo(item.id, file)} />
              {item.type === "ticker" && (
                <PriceList prices={show.prices} onChange={(edit) => updateShow((s) => ({ ...s, prices: edit(s.prices) }))} />
              )}
            </div>
          ) : (
            <div className="tc-empty">Add something, then change how it looks here.</div>
          )}
        </section>
      </div>
    </>
  );
}
