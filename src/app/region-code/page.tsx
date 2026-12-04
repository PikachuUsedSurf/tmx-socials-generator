"use client";

import { useMemo, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Check, Copy, Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SortHeader, ROW_TRANSITION, type SortDir } from "@/components/shell/sort-header";
import { useCopy } from "@/hooks/use-copy";
import {
  COMMODITIES,
  REGION_CODES,
  UNIONS,
  generateCommodityCode,
  titleCase,
} from "@/lib/constants/commodity-codes";

// The view answers: what is the code for this region, and what is this lot's full code?
const REGIONS = Object.entries(REGION_CODES).map(([name, code]) => ({ name, code }));
const NO_UNION = "__none";

export default function RegionCodesPage() {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<"name" | "code">("name");
  const [dir, setDir] = useState<SortDir>("asc");
  const [commodity, setCommodity] = useState("");
  const [region, setRegion] = useState("");
  const [union, setUnion] = useState(NO_UNION);
  const { copiedKey, copy } = useCopy();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = REGIONS.filter((r) => !q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q));
    return filtered.sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return dir === "asc" ? cmp : -cmp;
    });
  }, [query, sortKey, dir]);

  const sortBy = (key: "name" | "code") => {
    if (key === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setDir("asc");
    }
  };

  const lotCode = generateCommodityCode(commodity, region, union === NO_UNION ? "" : union);

  return (
    <MotionConfig reducedMotion="user">
      <div className="tc-title-row">
        <div>
          <h1>Region codes</h1>
          <p className="tc-sub tc-num">
            {REGIONS.length} regions, from Arusha (ARUS) to Zanzibar (ZANZ)
          </p>
        </div>
      </div>

      {/* 408px of table (a 40px header and 7.5 rows) ends level with the lot code card; a filtered list shrinks to its rows */}
      <div className="tc-row-3" style={{ alignItems: "start" }}>
        <section className="tc-card tc-span-2 tc-table-card" data-guide="regions" aria-labelledby="regions-title">
          <div className="tc-card-head">
            <h2 id="regions-title">
              Regions{" "}
              <span className="tc-num" style={{ color: "var(--faint)", fontWeight: 400, fontSize: "var(--fs-body)" }}>
                {rows.length === REGIONS.length ? REGIONS.length : `${rows.length} of ${REGIONS.length}`}
              </span>
            </h2>
            <div className="tc-search-field">
              <Search aria-hidden="true" />
              <input
                className="tc-input"
                type="search"
                placeholder="Find a region"
                aria-label="Find a region"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="tc-table-scroll" style={{ maxHeight: 408 }}>
            <table className="tc-table">
              <thead>
                <tr>
                  <SortHeader label="Region" active={sortKey === "name"} dir={dir} onSort={() => sortBy("name")} />
                  <SortHeader label="Code" active={sortKey === "code"} dir={dir} onSort={() => sortBy("code")} />
                  <th scope="col" className="n"><span className="tc-sr">Copy</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={3}>
                      <div className="tc-empty" style={{ minHeight: 48, whiteSpace: "normal" }}>
                        No region called “{query.trim()}”.
                      </div>
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <motion.tr key={r.code} layout="position" transition={ROW_TRANSITION}>
                      <td>{titleCase(r.name)}</td>
                      <td className="tc-code">{r.code}</td>
                      <td className="n">
                        <button
                          type="button"
                          className="tc-btn"
                          data-variant="icon"
                          aria-label={`Copy ${r.code}, the code for ${titleCase(r.name)}`}
                          onClick={() => copy(r.code, r.code, `Code ${r.code}`)}
                        >
                          {copiedKey === r.code ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="tc-card tc-before-medium" data-guide="lot-code" aria-labelledby="builder-title">
          <div className="tc-card-head">
            <h2 id="builder-title">Lot code</h2>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            <div className="tc-field">
              <label className="tc-label" id="lot-commodity">Commodity</label>
              <Select value={commodity} onValueChange={setCommodity}>
                <SelectTrigger aria-labelledby="lot-commodity">
                  <SelectValue placeholder="Pick a commodity" />
                </SelectTrigger>
                <SelectContent>
                  {COMMODITIES.map((c) => (
                    <SelectItem key={c} value={c}>{titleCase(c)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="tc-field">
              <label className="tc-label" id="lot-region">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger aria-labelledby="lot-region">
                  <SelectValue placeholder="Pick a region" />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r.name} value={r.name}>{titleCase(r.name)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="tc-field">
              <label className="tc-label" id="lot-union">Union</label>
              <Select value={union} onValueChange={setUnion}>
                <SelectTrigger aria-labelledby="lot-union">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_UNION}>No union</SelectItem>
                  {UNIONS.map((u) => (
                    <SelectItem key={u} value={u}>{u}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="tc-well" style={{ padding: "12px 16px", minHeight: 72 }} aria-live="polite">
              {lotCode ? (
                <>
                  <div className="tc-code" style={{ fontSize: "var(--fs-section)", lineHeight: "24px" }}>
                    {lotCode.split(" (")[0]}
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: "var(--fs-small)" }}>
                    {lotCode.slice(lotCode.indexOf("(") + 1, -1)}
                  </div>
                </>
              ) : (
                <span className="tc-dash" title="Pick a commodity and a region">-</span>
              )}
            </div>
          </div>
          <div className="tc-card-foot" style={{ justifyContent: "flex-end" }}>
            <button
              type="button"
              className="tc-btn"
              disabled={!lotCode}
              onClick={() => copy("lot", lotCode, "Lot code")}
            >
              {copiedKey === "lot" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              {copiedKey === "lot" ? "Copied" : "Copy lot code"}
            </button>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
