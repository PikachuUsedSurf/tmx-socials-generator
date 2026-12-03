"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, type TargetAndTransition } from "framer-motion";
import { isOnScreen, type Entrance, type Item, type Show, type Slide, type SlideTransition } from "@/lib/screen/show";
import { usePrices } from "@/lib/screen/live-prices";
import { StageContext, useStage } from "./stage-context";
import { ItemView } from "./item-view";

const EASE = [0.65, 0, 0.35, 1] as const;
const AT_REST: TargetAndTransition = { x: 0, y: 0, scale: 1, opacity: 1 };
/** Keeps the old slide up, in effect unchanged, while the new one covers it */
const HOLD: TargetAndTransition = { opacity: 0.999 };

const TRANSITIONS: Record<SlideTransition, { from: TargetAndTransition; leave: TargetAndTransition; rest?: TargetAndTransition }> = {
  cut: { from: {}, leave: { opacity: 0 } },
  fade: { from: { opacity: 0 }, leave: HOLD },
  "push-left": { from: { x: "100%" }, leave: { x: "-100%" } },
  "push-right": { from: { x: "-100%" }, leave: { x: "100%" } },
  "push-up": { from: { y: "100%" }, leave: { y: "-100%" } },
  "push-down": { from: { y: "-100%" }, leave: { y: "100%" } },
  zoom: { from: { scale: 0.6, opacity: 0 }, leave: HOLD },
  wipe: { from: { clipPath: "inset(0% 100% 0% 0%)" }, leave: HOLD, rest: { clipPath: "inset(0% 0% 0% 0%)" } },
  circle: { from: { clipPath: "circle(0% at 50% 50%)" }, leave: HOLD, rest: { clipPath: "circle(75% at 50% 50%)" } },
};

interface Change {
  kind: SlideTransition;
  seconds: number;
}

const timing = ({ kind, seconds }: Change) => ({ duration: kind === "cut" ? 0 : seconds, ease: EASE });

const SLIDE_VARIANTS = {
  from: ({ kind }: Change): TargetAndTransition => TRANSITIONS[kind].from,
  rest: (change: Change): TargetAndTransition => ({
    ...AT_REST,
    ...TRANSITIONS[change.kind].rest,
    transition: timing(change),
  }),
  leave: (change: Change): TargetAndTransition => ({ ...TRANSITIONS[change.kind].leave, transition: timing(change) }),
};

/** Where an item starts from, so that it comes in from outside the screen and not from its own edge */
function entranceFrom(entrance: Entrance, left: number, top: number, width: number, height: number, screen: { width: number; height: number }): TargetAndTransition {
  switch (entrance) {
    case "fade":
      return { opacity: 0 };
    case "top":
      return { y: -(top + height) };
    case "bottom":
      return { y: screen.height - top };
    case "left":
      return { x: -(left + width) };
    case "right":
      return { x: screen.width - left };
    case "zoom":
      return { scale: 0.4, opacity: 0 };
    case "none":
      return {};
  }
}

function Items({ items, elapsed }: { items: Item[]; elapsed: number | null }) {
  const stage = useStage();
  // a stopped slide shows everything on it, whatever the timing, so it can all be arranged
  const shown = elapsed === null || !stage.playing ? items : items.filter((item) => isOnScreen(item, elapsed));
  return (
    <AnimatePresence>
      {shown.map((item) => {
        const left = (item.box.x / 100) * stage.width;
        const top = (item.box.y / 100) * stage.height;
        const width = (item.box.w / 100) * stage.width;
        const height = (item.box.h / 100) * stage.height;
        return (
          <motion.div
            key={item.id}
            initial={stage.playing ? entranceFrom(item.entrance, left, top, width, height, stage) : false}
            animate={AT_REST}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
            transition={{ duration: stage.playing ? item.entranceSeconds : 0, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ position: "absolute", left, top, width, height, overflow: "hidden" }}
          >
            <ItemView item={item} width={width} height={height} />
          </motion.div>
        );
      })}
    </AnimatePresence>
  );
}

/** The screen itself, drawn at its real size and shrunk to fit. `children` sit on top, in page pixels. */
export function Stage({
  show,
  slide,
  elapsed,
  playing,
  sound = false,
  editing = false,
  children,
}: {
  show: Show;
  slide: Slide | null;
  elapsed: number;
  playing: boolean;
  sound?: boolean;
  editing?: boolean;
  children?: React.ReactNode;
}) {
  const { width, height } = show;
  const areaRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const prices = usePrices(show.prices);

  useLayoutEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const fit = () => setScale(Math.min(area.clientWidth / width, area.clientHeight / height));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    return () => observer.disconnect();
  }, [width, height]);

  const value = useMemo(
    () => ({ width, height, scale, playing, sound, editing, prices }),
    [width, height, scale, playing, sound, editing, prices],
  );
  const change: Change = { kind: playing && slide ? slide.transition : "cut", seconds: slide?.transitionSeconds ?? 0 };

  return (
    <div ref={areaRef} className="tc-screen-area">
      <div className="tc-screen-frame" style={{ width: width * scale, height: height * scale }}>
        <StageContext.Provider value={value}>
          <div className="tc-screen-canvas" style={{ width, height, transform: `scale(${scale})` }}>
            <AnimatePresence initial={false} custom={change}>
              {slide && (
                <motion.div
                  key={slide.id}
                  custom={change}
                  variants={SLIDE_VARIANTS}
                  initial="from"
                  animate="rest"
                  exit="leave"
                  style={{ position: "absolute", inset: 0, overflow: "hidden", background: slide.background }}
                >
                  <Items items={slide.items} elapsed={elapsed} />
                </motion.div>
              )}
            </AnimatePresence>
            <Items items={show.always} elapsed={null} />
          </div>
        </StageContext.Provider>
        {children}
      </div>
    </div>
  );
}
