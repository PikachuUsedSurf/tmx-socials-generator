"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { CircleQuestionMark, X } from "lucide-react";
import { GUIDES, type GuideStep } from "@/lib/guide";

const SEEN_KEY = "tmx.guideSeen";
/** room between an element and the ring around it */
const PAD = 6;
/** room between the ring and the card */
const GAP = 12;
/** room kept clear at the window's edges */
const EDGE = 8;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** The element a step is about: the sidebar and the phone menu button share a target, and only one is ever on screen */
const findTarget = ({ target }: GuideStep) =>
  [...document.querySelectorAll<HTMLElement>(`[data-guide="${target}"]`)].find((el) => el.getClientRects().length > 0);

/** Puts the ring around the target, and the card on the first side with room for it */
function place(target: HTMLElement, ring: HTMLElement, card: HTMLElement) {
  const { innerWidth, innerHeight } = window;
  const box = target.getBoundingClientRect();
  const left = Math.max(box.left - PAD, EDGE);
  const top = Math.max(box.top - PAD, EDGE);
  const right = Math.min(box.right + PAD, innerWidth - EDGE);
  const bottom = Math.min(box.bottom + PAD, innerHeight - EDGE);
  Object.assign(ring.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: `${right - left}px`,
    height: `${bottom - top}px`,
  });

  const { offsetWidth: width, offsetHeight: height } = card;
  const maxX = innerWidth - width - EDGE;
  const maxY = innerHeight - height - EDGE;
  let x = clamp((left + right - width) / 2, EDGE, maxX);
  let y = clamp(top, EDGE, maxY);
  if (bottom + GAP <= maxY) y = bottom + GAP;
  else if (top - GAP - height >= EDGE) y = top - GAP - height;
  else if (right + GAP <= maxX) x = right + GAP;
  else if (left - GAP - width >= EDGE) x = left - GAP - width;
  // no side has room: over the target's lower edge
  else y = maxY;
  card.style.left = `${x}px`;
  card.style.top = `${y}px`;
}

/** The guide button, and the guide to the page it opens. Opens by itself on the first visit to the home page. */
export function Guide({ pathname }: { pathname: string }) {
  const [steps, setSteps] = useState<GuideStep[]>([]);
  const [index, setIndex] = useState(0);
  const ring = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const guide = GUIDES[pathname];
  const step = steps[index];

  const start = () => {
    setSteps(guide.filter(findTarget));
    setIndex(0);
  };
  const close = () => {
    setSteps([]);
    try {
      window.localStorage.setItem(SEEN_KEY, "true");
    } catch {
      /* not persisted */
    }
  };

  useEffect(() => {
    if (pathname !== "/") return;
    try {
      if (window.localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return; // storage blocked: it would open on every visit
    }
    // the page arrives after the shell, so wait until there is something to point at
    const timer = setInterval(() => {
      if (!findTarget(guide[0])) return;
      clearInterval(timer);
      start();
    }, 200);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!step) return;
    findTarget(step)?.scrollIntoView({ block: "start" });
    // every frame, so the ring stays on its element while the page resizes or finishes loading
    let frame = requestAnimationFrame(function follow() {
      const target = findTarget(step);
      if (target && ring.current && card.current) place(target, ring.current, card.current);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [step]);

  if (!guide) return null;

  return (
    <Dialog.Root open={step !== undefined} onOpenChange={(open) => (open ? start() : close())}>
      <Dialog.Trigger className="tc-btn" data-variant="icon" data-guide="guide" aria-label="Guide to this page" title="Guide to this page">
        <CircleQuestionMark aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <div ref={ring} className="tc-guide-ring" />
        <Dialog.Content ref={card} className="tc-guide" onInteractOutside={(e) => e.preventDefault()}>
          {step && (
            <>
              <div aria-live="polite">
                <Dialog.Title>{step.title}</Dialog.Title>
                <Dialog.Description>{step.text}</Dialog.Description>
              </div>
              <div className="tc-guide-foot">
                <span className="tc-num">
                  {index + 1} of {steps.length}
                </span>
                {index > 0 && (
                  <button type="button" className="tc-btn" data-variant="ghost" onClick={() => setIndex(index - 1)}>
                    Back
                  </button>
                )}
                <button
                  type="button"
                  className="tc-btn"
                  data-variant="primary"
                  autoFocus
                  onClick={() => (index + 1 < steps.length ? setIndex(index + 1) : close())}
                >
                  {index + 1 < steps.length ? "Next" : "Done"}
                </button>
              </div>
              <Dialog.Close className="tc-btn" data-variant="icon" aria-label="Close the guide">
                <X aria-hidden="true" />
              </Dialog.Close>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
