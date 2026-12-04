import Link from "next/link";
import { Image as ImageIcon, Type } from "lucide-react";
import { commitTitle, formatShortDate, getCommits } from "@/lib/github";
import { PosterProofCard } from "@/components/hub/poster-proof-card";
import { CaptionsCard } from "@/components/hub/captions-card";
import { WhatsNew } from "@/components/hub/whats-new";
import { DataTools } from "@/components/hub/data-tools";
import { HubSampleNotice } from "@/components/hub/sample-notice";

// The hub answers: which tool do I open for today's auction, and is the poster ready to go?
// Face: TMX green as the one data hue on true black. Signature: the poster proof.
export default async function Home() {
  const commits = await getCommits(5);
  const latest = commits?.[0];

  return (
    <>
      <div className="tc-title-row">
        <div>
          <h1>TMX Content Generator</h1>
          <p className="tc-sub">Posters, captions and price tables for TMX auctions.</p>
          {latest ? (
            <p className="tc-finding">
              Latest change: {commitTitle(latest)}{" "}
              <time className="tc-num" dateTime={latest.commit.author.date}>
                · {formatShortDate(latest.commit.author.date)}
              </time>
            </p>
          ) : (
            <p className="tc-finding" style={{ color: "var(--faint)" }}>
              Couldn&apos;t load recent changes
            </p>
          )}
          <HubSampleNotice />
        </div>
        <div className="tc-actions" data-guide="hub-start">
          <Link href="/social-media-generator" className="tc-btn">
            <Type aria-hidden="true" />
            Write captions
          </Link>
          <Link href="/social-media-poster" className="tc-btn" data-variant="primary">
            <ImageIcon aria-hidden="true" />
            New poster
          </Link>
        </div>
      </div>

      <div className="tc-row-3">
        <PosterProofCard />
        <CaptionsCard />
      </div>
      <div className="tc-row-3 tc-hub-row-2">
        <WhatsNew commits={commits} className="tc-span-2" />
        <DataTools className="tc-before-medium" />
      </div>
    </>
  );
}
