import { CircleAlert, ExternalLink } from "lucide-react";
import {
  COMMITS_PAGE_URL,
  commitTitle,
  formatCommitDate,
  type GitHubCommit,
} from "@/lib/github";
import { RetryButton } from "./retry-button";

// Each author keeps one pale tint of their own hue, in order of first appearance (tints are 60 degrees or more apart)
const TINTS = ["var(--tint-1)", "var(--tint-2)", "var(--tint-3)"];

export function WhatsNew({
  commits,
  rows = 5,
  className,
}: {
  commits: GitHubCommit[] | null;
  rows?: number;
  className?: string;
}) {
  const authors: string[] = [];
  const tintFor = (name: string) => {
    if (!authors.includes(name)) authors.push(name);
    return TINTS[authors.indexOf(name) % TINTS.length];
  };

  return (
    <section className={`tc-card ${className ?? ""}`} data-guide="whats-new" aria-labelledby="whats-new-title">
      <div className="tc-card-head">
        <h2 id="whats-new-title">What&apos;s new</h2>
        <a className="tc-link" href={COMMITS_PAGE_URL} target="_blank" rel="noopener noreferrer">
          Commit history
          <ExternalLink aria-hidden="true" />
        </a>
      </div>
      {commits === null ? (
        <div className="tc-error" role="alert">
          <CircleAlert aria-hidden="true" />
          <span style={{ flex: 1 }}>Couldn&apos;t reach GitHub. Showing nothing until it answers.</span>
          <RetryButton />
        </div>
      ) : commits.length === 0 ? (
        <div className="tc-empty">No changes yet.</div>
      ) : (
        <div className="tc-list">
          {commits.slice(0, rows).map((commit) => {
            const author = commit.commit.author.name;
            const title = commitTitle(commit);
            return (
              <a
                key={commit.sha}
                className="tc-list-row"
                href={commit.html_url}
                target="_blank"
                rel="noopener noreferrer"
                title={title}
              >
                <span className="tc-avatar" style={{ background: tintFor(author) }} aria-hidden="true">
                  {author.charAt(0).toUpperCase()}
                </span>
                <span className="tc-list-main">
                  <span className="tc-list-title">{title}</span>
                  <span className="tc-list-meta tc-faint tc-num">
                    {author} · {formatCommitDate(commit.commit.author.date)} · {commit.sha.slice(0, 7)}
                  </span>
                </span>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
