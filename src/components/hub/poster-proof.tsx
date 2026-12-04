"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { PosterCanvas } from "@/components/poster";
import type { PosterState, CropName } from "@/lib/types";
import { POSTER_WIDTH } from "@/lib/types";
import { DEFAULT_POSTER_STATE } from "@/lib/constants/poster-defaults";
import { CROP_BACKGROUND_IMAGES } from "@/lib/constants/crops";
import { generatePosterContent, mergeContentIntoState } from "@/lib/generators";

/** The poster for an auction, built by the same generator and defaults as the poster tool */
export function buildPosterState(
  locations: string[],
  crop: CropName | "",
  date: string,
  time: string,
  language: "sw" | "en",
): PosterState {
  let state: PosterState = structuredClone(DEFAULT_POSTER_STATE);
  if (crop) {
    const image = CROP_BACKGROUND_IMAGES[crop]?.[0]?.url;
    // crops still waiting for a photo point at a missing placeholder, which would fail the download
    if (image) state.backgroundImage = image.startsWith("/placeholder") ? "" : image;
  }
  if (locations.length > 0 && crop && date && time) {
    state = mergeContentIntoState(state, generatePosterContent(locations, crop, date, time, language));
  }
  return state;
}

class ProofBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="tc-empty" role="alert" style={{ height: "100%", borderStyle: "solid" }}>
          <span>Couldn&apos;t render the proof.</span>
          <button
            type="button"
            className="tc-btn"
            data-variant="ghost"
            onClick={() => {
              this.setState({ failed: false });
              this.props.onRetry();
            }}
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * The poster proof: the real 1080 x 1080 poster scaled into its well at its true ratio,
 * never cropped, tinted or framed.
 */
export function ScaledPoster({ state, label }: { state: PosterState; label: string }) {
  const wellRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(240 / POSTER_WIDTH);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const el = wellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / POSTER_WIDTH));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="tc-proof-well" ref={wellRef} role="img" aria-label={label}>
      <ProofBoundary key={attempt} onRetry={() => setAttempt((n) => n + 1)}>
        <div className="tc-proof-art" style={{ transform: `scale(${scale})` }} aria-hidden="true">
          <PosterCanvas {...state} id={`proof-${attempt}`} />
        </div>
      </ProofBoundary>
    </div>
  );
}
