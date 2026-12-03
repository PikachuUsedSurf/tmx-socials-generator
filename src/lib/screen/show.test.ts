import { describe, expect, it } from "vitest";
import {
  EMPTY_SHOW,
  FULL,
  advance,
  isOnScreen,
  moveBy,
  newItem,
  newSlide,
  placeItem,
  tickerPieces,
  tile,
  usedMedia,
  webAddress,
  webVideo,
  type Item,
  type Price,
} from "./show";

describe("advance", () => {
  const a = newSlide(newItem("text"), 5);
  const b = newSlide(newItem("text"), 3);

  it("stays on a slide until its time is up, then moves on and loops", () => {
    expect(advance([a, b], { slideId: a.id, elapsed: 4 }, 0.5)).toEqual({ slideId: a.id, elapsed: 4.5 });
    expect(advance([a, b], { slideId: a.id, elapsed: 4.9 }, 0.1)).toEqual({ slideId: b.id, elapsed: 0 });
    expect(advance([a, b], { slideId: b.id, elapsed: 2.9 }, 0.2)).toEqual({ slideId: a.id, elapsed: 0 });
  });

  it("starts again from the first slide when the current one was deleted", () => {
    expect(advance([b], { slideId: a.id, elapsed: 2 }, 0.1)).toEqual({ slideId: b.id, elapsed: 0 });
    expect(advance([], { slideId: a.id, elapsed: 2 }, 0.1)).toEqual({ slideId: "", elapsed: 0 });
  });
});

describe("isOnScreen", () => {
  it("follows the start time and length", () => {
    const item = newItem("text", { startAt: 2, showFor: 3 });
    expect([1.9, 2, 4.9, 5].map((t) => isOnScreen(item, t))).toEqual([false, true, true, false]);
    expect(isOnScreen(newItem("text"), 999)).toBe(true);
  });
});

describe("placeItem", () => {
  const image = () => newItem("image", { mediaId: "m" });
  const boxes = (items: Item[]) => items.map((i) => i.box);

  it("splits the screen evenly as pictures are added", () => {
    const one = placeItem([], image());
    expect(boxes(one)).toEqual([FULL]);
    const two = placeItem(one, image());
    expect(boxes(two)).toEqual([
      { x: 0, y: 0, w: 50, h: 100 },
      { x: 50, y: 0, w: 50, h: 100 },
    ]);
    expect(boxes(placeItem(two, image()))).toEqual(tile(3));
  });

  it("keeps text in front and leaves a hand-made arrangement alone", () => {
    const withText = placeItem([image(), newItem("text")], image());
    expect(withText.map((i) => i.type)).toEqual(["image", "image", "text"]);

    const moved = { ...image(), box: { x: 5, y: 5, w: 30, h: 30 } };
    expect(placeItem([moved], image())[0].box).toEqual(moved.box);
  });

  it("covers the whole screen at any count", () => {
    for (let n = 1; n <= 9; n++) {
      expect(tile(n).reduce((area, b) => area + b.w * b.h, 0)).toBeCloseTo(10000);
    }
  });
});

describe("moveBy", () => {
  it("moves within the list and ignores moves past the ends", () => {
    const list = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(moveBy(list, "a", 1).map((x) => x.id)).toEqual(["b", "a", "c"]);
    expect(moveBy(list, "a", -1)).toBe(list);
    expect(moveBy(list, "c", 1)).toBe(list);
  });
});

describe("web addresses", () => {
  it("completes short addresses and refuses anything that isn't http", () => {
    expect(webAddress("tmx.co.tz")).toBe("https://tmx.co.tz/");
    expect(webAddress("http://10.0.0.5:8080/board")).toBe("http://10.0.0.5:8080/board");
    expect(webAddress("javascript:alert(1)")).toBeNull();
    expect(webAddress("  ")).toBeNull();
  });

  it("recognises the usual video links", () => {
    const youtube = { kind: "youtube", id: "dQw4w9WgXcQ" };
    expect(webVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s")).toEqual(youtube);
    expect(webVideo("youtu.be/dQw4w9WgXcQ?si=abc")).toEqual(youtube);
    expect(webVideo("https://youtube.com/live/dQw4w9WgXcQ")).toEqual(youtube);
    expect(webVideo("https://vimeo.com/76979871")).toEqual({ kind: "vimeo", id: "76979871", key: null });
    expect(webVideo("https://example.com/clip.mp4")).toEqual({ kind: "file", src: "https://example.com/clip.mp4" });
    expect(webVideo("https://example.com/page")).toBeNull();
    expect(webVideo("https://youtube.com/@tmx")).toBeNull();
  });
});

describe("tickerPieces", () => {
  const prices: Price[] = [
    { id: "1", commodity: "Chickpeas", location: "Simiyu", code: "CP", price: 1660, change: 20 },
    { id: "2", commodity: "Cashew", location: "Ruvuma", code: "", price: 2400, change: -10 },
  ];

  it("shows every price once per language, coloured by its change", () => {
    const pieces = tickerPieces(newItem("ticker", { language: "both" }), prices);
    expect(pieces.map((p) => p.text)).toEqual([
      "CHICKPEAS-SIMIYU-CP: 1,660",
      "CASHEW-RUVUMA: 2,400",
      "DENGU-SIMIYU-CP: 1,660",
      "KOROSHO-RUVUMA: 2,400",
    ]);
    expect(pieces.slice(0, 2).map((p) => p.color)).toEqual(["#00ff00", "#ff0000"]);
  });

  it("leaves out rows that are still being typed", () => {
    const half = [{ ...prices[0], price: 0 }, { ...prices[0], commodity: " " }];
    expect(tickerPieces(newItem("ticker"), half)).toEqual([]);
  });

  it("ends a pass with the message", () => {
    const pieces = tickerPieces(newItem("ticker", { language: "en", message: "Karibu TMX" }), prices);
    expect(pieces.at(-1)?.text).toBe("Karibu TMX");
  });
});

describe("usedMedia", () => {
  it("finds files on slides, always-on items and ticker logos", () => {
    const show = {
      ...EMPTY_SHOW,
      slides: [newSlide(newItem("image", { mediaId: "a" }))],
      always: [newItem("ticker", { logoId: "b" }), newItem("video", { mediaId: "c" })],
    };
    expect([...usedMedia(show)].sort()).toEqual(["a", "b", "c"]);
  });
});
