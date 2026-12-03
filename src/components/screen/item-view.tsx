"use client";

import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { webAddress, webVideo, type Item, type TextItem, type VideoItem, type WebItem, type WebVideoItem } from "@/lib/screen/show";
import { useMediaUrl } from "@/lib/screen/media";
import { Missing, useStage } from "./stage-context";
import { Ticker } from "./ticker";

const FILL: React.CSSProperties = { width: "100%", height: "100%", maxWidth: "none", border: 0 };

function Video({ src, fit, sound }: { src: string; fit: VideoItem["fit"]; sound: boolean }) {
  const stage = useStage();
  const ref = useRef<HTMLVideoElement>(null);
  const audible = sound && stage.sound;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!stage.playing) {
      video.pause();
      return;
    }
    const unmute = () => {
      video.muted = false;
    };
    video.muted = !audible;
    video.play().catch(() => {
      // browsers refuse sound until someone clicks the page: play silently until then
      if (!audible) return;
      video.muted = true;
      video.play().catch(() => {});
      window.addEventListener("pointerdown", unmute, { once: true });
    });
    return () => window.removeEventListener("pointerdown", unmute);
  }, [stage.playing, audible, src]);

  return <video ref={ref} src={src} loop muted playsInline preload="auto" style={{ ...FILL, objectFit: fit }} />;
}

function SavedFile({ item }: { item: Extract<Item, { type: "image" | "video" }> }) {
  const url = useMediaUrl(item.mediaId);
  if (url === undefined) return null;
  if (url === null) return <Missing>This file is no longer saved in this browser. Delete it and add it again.</Missing>;
  if (item.type === "video") return <Video src={url} fit={item.fit} sound={item.sound} />;
  return <img src={url} alt={item.name} style={{ ...FILL, objectFit: item.fit }} />;
}

function Text({ item }: { item: TextItem }) {
  const { playing } = useStage();
  const ref = useRef<HTMLDivElement>(null);
  const sideways = item.scroll === "left" || item.scroll === "right";
  const moving = playing && item.scroll !== "none";

  useLayoutEffect(() => {
    const text = ref.current;
    const frame = text?.parentElement;
    if (!moving || !text || !frame) return;
    // from just outside one edge to just outside the other
    const [room, length, axis] = sideways
      ? [frame.clientWidth, text.offsetWidth, "X"]
      : [frame.clientHeight, text.offsetHeight, "Y"];
    const path = [`translate${axis}(${room}px)`, `translate${axis}(${-length}px)`];
    if (item.scroll === "right" || item.scroll === "down") path.reverse();
    const animation = text.animate(
      { transform: path },
      { duration: ((room + length) / (item.speed * 60)) * 1000, iterations: Infinity },
    );
    return () => animation.cancel();
  }, [moving, sideways, item]);

  return (
    <div
      className="tc-screen-text"
      style={{
        background: item.background || undefined,
        // moving text is measured from the corner it travels from
        justifyContent: moving && sideways ? "flex-start" : { left: "flex-start", center: "center", right: "flex-end" }[item.align],
        alignItems: moving && !sideways ? "flex-start" : "center",
      }}
    >
      <div
        ref={ref}
        style={{
          flex: "none",
          width: sideways ? "max-content" : undefined,
          maxWidth: sideways ? undefined : "100%",
          whiteSpace: sideways ? "nowrap" : "pre-wrap",
          overflowWrap: sideways ? undefined : "anywhere",
          textAlign: item.align,
          color: item.color,
          fontFamily: `"${item.font}", sans-serif`,
          fontSize: item.size,
          fontWeight: item.bold ? 700 : 400,
          fontStyle: item.italic ? "italic" : undefined,
          lineHeight: 1.2,
        }}
      >
        {item.text}
      </div>
    </div>
  );
}

function WebPage({ item }: { item: WebItem }) {
  const url = webAddress(item.url);
  if (!url) return <Missing>Add a web address</Missing>;
  const zoom = item.zoom / 100;
  return (
    <iframe
      src={url}
      title={item.name}
      // scripts may run, but the page can't take over the whole window
      sandbox="allow-scripts allow-same-origin allow-forms"
      style={{
        border: 0,
        width: `${100 / zoom}%`,
        height: `${100 / zoom}%`,
        transform: `scale(${zoom})`,
        transformOrigin: "0 0",
        background: "#ffffff",
      }}
    />
  );
}

function WebVideoPlayer({ item }: { item: WebVideoItem }) {
  const stage = useStage();
  const video = webVideo(item.url);
  if (!video) return <Missing>{item.url.trim() ? "This link isn't a YouTube, Vimeo or MP4 video" : "Add a video link"}</Missing>;
  if (video.kind === "file") return <Video src={video.src} fit="contain" sound={item.sound} />;

  // a player that asks for sound before anyone has clicked the page won't start at all
  const audible = item.sound && stage.sound && navigator.userActivation?.hasBeenActive !== false;
  const on = (value: boolean) => (value ? "1" : "0");
  const src =
    video.kind === "youtube"
      ? `https://www.youtube.com/embed/${video.id}?${new URLSearchParams({
          autoplay: on(stage.playing),
          mute: on(!audible),
          loop: "1",
          playlist: video.id,
          controls: "0",
          playsinline: "1",
          rel: "0",
        })}`
      : `https://player.vimeo.com/video/${video.id}?${new URLSearchParams({
          ...(video.key ? { h: video.key } : {}),
          autoplay: on(stage.playing),
          muted: on(!audible),
          loop: "1",
          controls: "0",
        })}`;
  return (
    <iframe
      src={src}
      title={item.name}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      style={FILL}
    />
  );
}

/** One item's content, filling its frame. Width and height are in real screen pixels. */
export const ItemView = memo(function ItemView({ item, width, height }: { item: Item; width: number; height: number }) {
  switch (item.type) {
    case "image":
    case "video":
      return <SavedFile item={item} />;
    case "text":
      return <Text item={item} />;
    case "web":
      return <WebPage item={item} />;
    case "webvideo":
      return <WebVideoPlayer item={item} />;
    case "ticker":
      return <Ticker item={item} width={width} height={height} />;
  }
});
