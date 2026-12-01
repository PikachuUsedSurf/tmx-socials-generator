// The toolset's own change history, read live from the public GitHub repository.
// Every call revalidates every 5 minutes and fails soft: a network error returns null, never throws.

export const GITHUB_REPO = "PikachuUsedSurf/tmx-socials-generator";
export const COMMITS_PAGE_URL = `https://github.com/${GITHUB_REPO}/commits`;

export interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
}

async function fetchCommits(query: string): Promise<GitHubCommit[] | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits?${query}`, {
      next: { revalidate: 300 },
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    return Array.isArray(data) ? (data as GitHubCommit[]) : null;
  } catch {
    return null;
  }
}

const isMerge = (c: GitHubCommit) => /^Merge (branch|pull request|remote-tracking branch) /.test(c.commit.message);

/**
 * The latest changes to the tools, or null when GitHub could not be reached.
 * Merge commits say nothing about what changed, so they are skipped unless asked for
 * (the build switcher wants the true latest SHA).
 */
export async function getCommits(
  count = 5,
  { includeMerges = false }: { includeMerges?: boolean } = {},
): Promise<GitHubCommit[] | null> {
  const commits = await fetchCommits(`per_page=${includeMerges ? count : count * 2 + 5}`);
  if (!commits) return null;
  return (includeMerges ? commits : commits.filter((c) => !isMerge(c))).slice(0, count);
}

/** The date of the latest commit that touched a path, or null when unknown */
export async function getLastChange(path: string): Promise<string | null> {
  const commits = await fetchCommits(`per_page=1&path=${encodeURIComponent(path)}`);
  return commits?.[0]?.commit.author.date ?? null;
}

export function commitTitle(commit: GitHubCommit): string {
  return commit.commit.message.split("\n")[0];
}

export function formatCommitDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Dar_es_Salaam",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Dar_es_Salaam",
  });
}
