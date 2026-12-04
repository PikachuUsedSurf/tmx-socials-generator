import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { TOOLS } from "@/lib/tools";
import { formatShortDate, getCommits, getLastChange } from "@/lib/github";
import { TOOL_ICONS } from "@/components/shell/icons";
import { WhatsNew } from "@/components/hub/whats-new";

// The dashboard answers: which tools exist, and when did each last change?
export default async function DashboardPage() {
  const [commits, lastChanges] = await Promise.all([
    getCommits(5),
    Promise.all(TOOLS.map((t) => (t.sourcePath ? getLastChange(t.sourcePath) : Promise.resolve(null)))),
  ]);
  const known = lastChanges.filter(Boolean).length;

  return (
    <>
      <div className="tc-title-row">
        <div>
          <h1>Dashboard</h1>
          <p className="tc-sub">
            {TOOLS.length} tools in 3 groups
            {known < TOOLS.length && <span style={{ color: "var(--faint)" }}> · last change unknown for {TOOLS.length - known}</span>}
          </p>
        </div>
      </div>

      <div className="tc-row-3">
        <section className="tc-card tc-span-2 tc-table-card" data-guide="dashboard-tools" aria-labelledby="tools-title">
          <div className="tc-card-head">
            <h2 id="tools-title">Tools</h2>
          </div>
          <div className="tc-table-scroll">
            <table className="tc-table">
              <thead>
                <tr>
                  <th scope="col">Tool</th>
                  <th scope="col" className="tc-hide-compact">Group</th>
                  <th scope="col" className="n">Last change</th>
                  <th scope="col" className="n"><span className="tc-sr">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {TOOLS.map((tool, i) => {
                  const Icon = TOOL_ICONS[tool.icon];
                  const changed = lastChanges[i];
                  return (
                    <tr key={tool.href}>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                          <Icon aria-hidden="true" style={{ width: 16, height: 16, color: "var(--muted)" }} />
                          {tool.label}
                        </span>
                      </td>
                      <td className="tc-hide-compact" style={{ color: "var(--muted)" }}>{tool.group}</td>
                      <td className="n">
                        {changed ? (
                          <time dateTime={changed}>{formatShortDate(changed)}</time>
                        ) : (
                          <span className="tc-dash" title="GitHub did not answer">-</span>
                        )}
                      </td>
                      <td className="n">
                        <Link href={tool.href} className="tc-link" aria-label={`Open ${tool.label}`}>
                          Open
                          <ChevronRight aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        {/* four 80px rows end just above the last of the seven 48px table rows */}
        <WhatsNew commits={commits} rows={4} />
      </div>
    </>
  );
}
