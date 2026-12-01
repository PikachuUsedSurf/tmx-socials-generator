"use client";

import { useHubDraft } from "./use-draft";

/** One quiet notice per view while the poster and captions show the sample auction */
export function HubSampleNotice() {
  const draft = useHubDraft();
  if (!draft?.isSample) return null;
  return <p className="tc-notice">Sample data in the poster and captions</p>;
}
