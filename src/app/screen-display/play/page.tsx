"use client";

import { useEffect, useState } from "react";
import { Stage } from "@/components/screen/stage";
import { usePlayer, useStayAwake } from "@/components/screen/use-player";
import { EMPTY_SHOW } from "@/lib/screen/show";
import { useShow } from "@/lib/screen/store";

// The window that goes on the TV or second monitor. It follows the editor: every change appears here at once.
export default function PlayPage() {
  const saved = useShow();
  const show = saved ?? EMPTY_SHOW;
  const player = usePlayer(show.slides);
  const [hint, setHint] = useState(true);
  useStayAwake(true);

  useEffect(() => {
    const timer = setTimeout(() => setHint(false), 8000);
    return () => clearTimeout(timer);
  }, []);

  const nothing = saved !== null && saved.slides.length === 0 && saved.always.length === 0;
  return (
    <main
      className="tc-screen-play"
      data-hint={hint}
      onClick={() => {
        setHint(false);
        if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      }}
    >
      <Stage show={show} slide={player.slide} elapsed={player.elapsed} playing sound />
      {nothing ? (
        <p>Nothing to show yet. Add content on the Screen display page.</p>
      ) : (
        hint && <p>Click anywhere for full screen</p>
      )}
    </main>
  );
}
