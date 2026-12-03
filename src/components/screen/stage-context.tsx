"use client";

import { createContext, useContext } from "react";
import type { Price } from "@/lib/screen/show";

interface StageValue {
  /** screen size in real pixels */
  width: number;
  height: number;
  /** how much the stage is shrunk to fit its place on the page */
  scale: number;
  playing: boolean;
  /** false in the editor, so the sound only comes from the real display */
  sound: boolean;
  /** shows notes about unfinished items, which must never reach the audience */
  editing: boolean;
  prices: Price[];
}

export const StageContext = createContext<StageValue>({
  width: 1920,
  height: 1080,
  scale: 1,
  playing: false,
  sound: false,
  editing: false,
  prices: [],
});

export const useStage = () => useContext(StageContext);

/** A note in place of content that isn't ready. Only the editor shows it. */
export function Missing({ children }: { children: React.ReactNode }) {
  const { editing, scale } = useStage();
  if (!editing) return null;
  return (
    <div className="tc-screen-missing" style={{ fontSize: 14 / (scale || 1) }}>
      {children}
    </div>
  );
}
