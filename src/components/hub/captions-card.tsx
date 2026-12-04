"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Segmented } from "@/components/shell/segmented";
import { useCopy } from "@/hooks/use-copy";
import { generateSocialContent } from "@/lib/generators";
import { YOUTUBE_TITLE_MAX_LENGTH } from "@/lib/generators/social-content";
import { useHubDraft } from "./use-draft";

type Platform = "youtube" | "facebook" | "instagram";

const PLATFORMS: { value: Platform; label: string; what: string }[] = [
  { value: "youtube", label: "YouTube", what: "YouTube title" },
  { value: "facebook", label: "Facebook", what: "Facebook post" },
  { value: "instagram", label: "Instagram", what: "Instagram caption" },
];

export function CaptionsCard() {
  const draft = useHubDraft();
  const panelId = useId();
  const [platform, setPlatform] = useState<Platform>("youtube");
  const { copiedKey, copy } = useCopy();

  const content = useMemo(() => {
    if (!draft || !draft.crop || draft.locations.length === 0 || !draft.date || !draft.time) return null;
    return generateSocialContent(draft.locations, draft.crop, draft.date, draft.time);
  }, [draft]);

  const text = content?.[platform] ?? "";
  const current = PLATFORMS.find((p) => p.value === platform)!;
  const over = platform === "youtube" ? text.length - YOUTUBE_TITLE_MAX_LENGTH : 0;

  return (
    <section className="tc-card" data-guide="hub-captions" aria-labelledby="hub-captions-title">
      <div className="tc-card-head">
        <h2 id="hub-captions-title">Content generator</h2>
      </div>
      <Segmented
        label="Platform"
        asTabs
        controls={panelId}
        options={PLATFORMS}
        value={platform}
        onChange={setPlatform}
      />
      <div className="tc-caption" id={panelId} role="tabpanel" aria-label={current.what} style={{ marginTop: 10 }}>
        {!draft ? (
          <div style={{ display: "grid", gap: 8 }} aria-busy="true">
            <span className="tc-skel" style={{ height: 14, width: "92%" }} />
            <span className="tc-skel" style={{ height: 14, width: "84%" }} />
            <span className="tc-skel" style={{ height: 14, width: "60%" }} />
          </div>
        ) : content ? (
          <>
            <p key={platform}>{text}</p>
            <div className="tc-count">
              {platform === "youtube" ? (
                over > 0 ? <span className="tc-pill" data-tone="negative">Over by {over}</span> : null
              ) : (
                <>{text.length.toLocaleString("en-GB")} characters</>
              )}
            </div>
            {platform === "youtube" && over <= 0 && (
              <div className="tc-limit">
                <div
                  className="tc-limit-track"
                  role="img"
                  aria-label={`${text.length} of ${YOUTUBE_TITLE_MAX_LENGTH} characters in the YouTube title`}
                >
                  <span
                    className="tc-limit-fill"
                    style={{ width: `${Math.min(text.length / YOUTUBE_TITLE_MAX_LENGTH, 1) * 100}%` }}
                  />
                </div>
                <div className="tc-limit-labels" aria-hidden="true">
                  <span>{text.length} characters</span>
                  <span>{YOUTUBE_TITLE_MAX_LENGTH} max</span>
                </div>
              </div>
            )}
          </>
        ) : (
          <p style={{ color: "var(--muted)" }}>Pick a crop and a location to write captions.</p>
        )}
      </div>
      <div className="tc-card-foot">
        <Link href="/social-media-generator" className="tc-link">
          Write captions
        </Link>
        <button
          type="button"
          className="tc-btn"
          disabled={!content}
          onClick={() => copy(platform, text, current.what)}
        >
          {copiedKey === platform ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copiedKey === platform ? "Copied" : platform === "youtube" ? "Copy title" : "Copy caption"}
        </button>
      </div>
    </section>
  );
}
