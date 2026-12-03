"use client";

import { useCallback, useEffect, useState } from "react";
import { advance, type Position, type Slide } from "@/lib/screen/show";

const TICK_MS = 100;

/** Plays the slides in order, over and over */
export function usePlayer(slides: Slide[]) {
  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState<Position>({ slideId: "", elapsed: 0 });

  useEffect(() => {
    if (!playing || slides.length === 0) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const seconds = (now - last) / 1000;
      last = now;
      setPosition((at) => advance(slides, at, seconds));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [playing, slides]);

  const index = Math.max(0, slides.findIndex((s) => s.id === position.slideId));
  const slide: Slide | null = slides[index] ?? null;

  const step = (by: number) => {
    const next = slides[(index + by + slides.length) % slides.length];
    if (next) setPosition({ slideId: next.id, elapsed: 0 });
  };

  /** Stops on a slide so it can be edited */
  const hold = useCallback((slideId: string) => {
    setPlaying(false);
    setPosition((at) => (at.slideId === slideId ? at : { slideId, elapsed: 0 }));
  }, []);

  return { slide, index, elapsed: position.elapsed, playing, setPlaying, step, hold };
}

/** Stops the computer's screen from going to sleep while the show is up */
export function useStayAwake(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let done = false;
    const request = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const granted = await navigator.wakeLock.request("screen");
        if (done) void granted.release();
        else lock = granted;
      } catch {
        // refused, for example on low battery: the show still plays
      }
    };
    void request();
    // the browser drops the lock whenever the window is hidden
    document.addEventListener("visibilitychange", request);
    return () => {
      done = true;
      document.removeEventListener("visibilitychange", request);
      void lock?.release();
    };
  }, [active]);
}
