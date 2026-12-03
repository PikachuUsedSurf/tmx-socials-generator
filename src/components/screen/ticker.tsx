"use client";

import { useEffect, useRef } from "react";
import { tickerPieces, type TickerItem } from "@/lib/screen/show";
import { useMediaUrl } from "@/lib/screen/media";
import { Missing, useStage } from "./stage-context";

/**
 * The scrolling price board. Text runs off the left of one row and continues on the row below.
 * Drawn on a canvas so hundreds of prices scroll smoothly: only what is on screen is drawn.
 */
export function Ticker({ item, width, height }: { item: TickerItem; width: number; height: number }) {
  const { scale, playing, prices } = useStage();
  const logoUrl = useMediaUrl(item.logoId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offset = useRef(0);
  const empty = tickerPieces(item, prices).length === 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const density = scale * (window.devicePixelRatio || 1);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);

    const rowHeight = height / item.rows;
    const size = (rowHeight * item.size) / 100;
    const font = `${item.bold ? "bold " : ""}${size}px "${item.font}", sans-serif`;
    const logo = new Image();
    let pieces: (ReturnType<typeof tickerPieces>[number] & { at: number; logoWidth: number; textWidth: number; end: number })[] = [];
    let total = 0;

    const measure = () => {
      ctx.font = font;
      total = 0;
      pieces = tickerPieces(item, prices).map((piece) => {
        const at = total;
        const logoWidth = piece.logo && logo.naturalHeight ? (size * 1.2 * logo.naturalWidth) / logo.naturalHeight : 0;
        const textWidth = ctx.measureText(piece.text).width;
        total += (logoWidth ? logoWidth + size * 0.4 : 0) + textWidth + (piece.trend ? size * 0.7 : 0) + size;
        return { ...piece, at, logoWidth, textWidth, end: total };
      });
    };

    const draw = () => {
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.fillStyle = item.background;
      ctx.fillRect(0, 0, width, height);
      if (!(total > 0)) return;
      ctx.font = font;
      ctx.textBaseline = "middle";
      for (let row = 0; row < item.rows; row++) {
        const from = (offset.current + row * width) % total;
        const y = rowHeight * (row + 0.5);
        let i = pieces.findIndex((p) => p.end > from);
        let x = pieces[i].at - from;
        while (x < width) {
          const piece = pieces[i];
          let left = x;
          if (piece.logoWidth) {
            ctx.drawImage(logo, left, y - size * 0.6, piece.logoWidth, size * 1.2);
            left += piece.logoWidth + size * 0.4;
          }
          ctx.fillStyle = piece.color;
          ctx.fillText(piece.text, left, y);
          if (piece.trend) {
            const tip = left + piece.textWidth + size * 0.4;
            const half = size * 0.22 * piece.trend;
            ctx.beginPath();
            ctx.moveTo(tip, y - half);
            ctx.lineTo(tip - size * 0.24, y + half);
            ctx.lineTo(tip + size * 0.24, y + half);
            ctx.fill();
          }
          x += piece.end - piece.at;
          i = (i + 1) % pieces.length;
        }
      }
    };

    const refresh = () => {
      measure();
      draw();
    };
    refresh();
    let closed = false;
    // widths change once the font or the logo has arrived
    void document.fonts.load(font).then(() => {
      if (!closed) refresh();
    });
    if (logoUrl) {
      logo.onload = refresh;
      logo.src = logoUrl;
    }

    let frame = 0;
    if (playing) {
      let last = performance.now();
      const run = (now: number) => {
        // a window that was hidden picks up where it left off
        const seconds = Math.min(0.1, Math.max(0, now - last) / 1000);
        last = now;
        if (total > 0) offset.current = (offset.current + seconds * item.speed * 60) % total;
        draw();
        frame = requestAnimationFrame(run);
      };
      frame = requestAnimationFrame(run);
    }
    return () => {
      closed = true;
      logo.onload = null;
      cancelAnimationFrame(frame);
    };
  }, [item, prices, width, height, scale, playing, logoUrl]);

  return (
    <>
      <canvas ref={canvasRef} style={{ width: "100%", height: "100%", maxWidth: "none" }} />
      {empty && <Missing>Add prices to this ticker</Missing>}
    </>
  );
}
