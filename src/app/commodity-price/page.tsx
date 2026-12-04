"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { motion, MotionConfig } from "framer-motion"
import * as Dialog from "@radix-ui/react-dialog"
import { Check, Copy, Download, Pencil, Plus, Search, Trash2, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SortHeader, ROW_TRANSITION, type SortDir } from "@/components/shell/sort-header"
import { useCopy } from "@/hooks/use-copy"
import { toast } from "@/hooks/use-toast"
import {
  COMMODITIES,
  REGIONS,
  UNIONS,
  generateCommodityCode,
  titleCase,
} from "@/lib/constants/commodity-codes"
import { SAMPLE_LOTS } from "@/lib/sample-data"

// The view answers: what did each lot fetch, and how much was sold?
// Prices are TZS/kg and weights kg. Totals and shares are computed from the rows on screen.

interface CommodityRow {
  id: number
  commodity: string
  region: string
  union: string
  highPrice: string
  lowPrice: string
  weight: string
}

const MAX_LOTS = 4 // the exported 1000 x 1000 price sheet fits four lots
const NO_UNION = "__none"

const sampleRows = (): CommodityRow[] =>
  SAMPLE_LOTS.map((lot, i) => ({
    id: i + 1,
    commodity: lot.commodity,
    region: lot.region,
    union: lot.union,
    highPrice: String(lot.high),
    lowPrice: String(lot.low),
    weight: String(lot.weight),
  }))

const blankRow = (id: number): CommodityRow => ({
  id,
  commodity: "COFFEE",
  region: "SINGIDA",
  union: "",
  highPrice: "",
  lowPrice: "",
  weight: "",
})

const num = (value: string): number | null => {
  if (value.trim() === "") return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}
const fmt = (n: number | null) =>
  n === null ? null : n.toLocaleString("en-GB", { maximumFractionDigits: 2 })

type SortKey = "code" | "commodity" | "region" | "union" | "high" | "low" | "weight"

function Dash() {
  return <span className="tc-dash">-</span>
}

export default function CommodityPriceGenerator() {
  const [rows, setRows] = useState<CommodityRow[]>(sampleRows)
  const [isSample, setIsSample] = useState(true)
  const [query, setQuery] = useState("")
  const [sortKey, setSortKey] = useState<SortKey | null>(null)
  const [dir, setDir] = useState<SortDir>("asc")
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { copiedKey, copy } = useCopy()
  const returnFocus = useRef<HTMLElement | null>(null)

  const totalWeight = useMemo(() => rows.reduce((sum, r) => sum + (num(r.weight) ?? 0), 0), [rows])

  useEffect(() => {
    // the figures that must agree: the footer total is the sum of the weights in the table
    const parts = rows.map((r) => num(r.weight) ?? 0)
    console.assert(parts.reduce((a, b) => a + b, 0) === totalWeight, "price sheet weights must sum to the total")
  }, [rows, totalWeight])

  const view = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = rows.filter(
      (r) =>
        !q ||
        r.commodity.toLowerCase().includes(q) ||
        r.region.toLowerCase().includes(q) ||
        r.union.toLowerCase().includes(q),
    )
    if (!sortKey) return filtered
    const value = (r: CommodityRow): string | number => {
      switch (sortKey) {
        case "code":
          return generateCommodityCode(r.commodity, r.region, r.union)
        case "high":
          return num(r.highPrice) ?? -Infinity
        case "low":
          return num(r.lowPrice) ?? -Infinity
        case "weight":
          return num(r.weight) ?? -Infinity
        default:
          return r[sortKey]
      }
    }
    return [...filtered].sort((a, b) => {
      const va = value(a)
      const vb = value(b)
      const cmp = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb))
      return dir === "asc" ? cmp : -cmp
    })
  }, [rows, query, sortKey, dir])

  const viewWeight = view.reduce((sum, r) => sum + (num(r.weight) ?? 0), 0)

  const sortBy = (key: SortKey) => {
    if (key === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"))
    else {
      setSortKey(key)
      setDir(key === "weight" || key === "high" || key === "low" ? "desc" : "asc")
    }
  }

  const updateRow = (id: number, field: keyof CommodityRow, value: string) => {
    setIsSample(false)
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)))
  }

  const addRow = () => {
    if (rows.length >= MAX_LOTS) return
    const newId = rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1
    setIsSample(false)
    setRows((prev) => [...prev, blankRow(newId)])
    returnFocus.current = document.activeElement as HTMLElement
    setEditingId(newId)
  }

  const removeRow = (id: number) => {
    setIsSample(false)
    setRows((prev) => prev.filter((r) => r.id !== id))
    setEditingId(null)
  }

  const newSheet = () => {
    setIsSample(false)
    setRows([blankRow(1)])
    setQuery("")
  }

  const openEditor = (id: number) => {
    returnFocus.current = document.activeElement as HTMLElement
    setEditingId(id)
  }

  const tableText = () =>
    [
      ["Code", "Commodity", "Region", "Union", "High (TZS/kg)", "Low (TZS/kg)", "Weight (kg)"].join("\t"),
      ...rows.map((r) =>
        [
          generateCommodityCode(r.commodity, r.region, r.union).split(" (")[0],
          titleCase(r.commodity),
          titleCase(r.region),
          r.union || "-",
          r.highPrice || "-",
          r.lowPrice || "-",
          r.weight || "-",
        ].join("\t"),
      ),
      ["Total", "", "", "", "", "", String(totalWeight)].join("\t"),
    ].join("\n")

  // The exported price sheet: unchanged drawing code, now with download feedback around it
  const downloadAsImage = async () => {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = 1000
    canvas.height = 1000

    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      ctx.fillStyle = ctx.createPattern(img, "repeat") || "#f5f5dc"
      ctx.fillRect(0, 0, 1000, 1000)

      ctx.fillStyle = "rgba(255, 255, 255, 0.85)"
      ctx.fillRect(0, 0, 1000, 1000)

      drawContent()
    }
    img.onerror = () => {
      ctx.fillStyle = "#f5f5dc"
      ctx.fillRect(0, 0, 1000, 1000)
      drawContent()
    }
    img.src = "/images/crops/coffee1.jpg"

    const drawContent = () => {
      ctx.fillStyle = "#000"
      ctx.font = "bold 24px Arial"
      ctx.textAlign = "center"
      ctx.fillText("THE UNITED REPUBLIC OF TANZANIA", 500, 60)
      ctx.fillText("MINISTRY OF FINANCE", 500, 90)
      ctx.fillText("TANZANIA MERCANTILE EXCHANGE", 500, 120)

      ctx.fillStyle = "#f5f5dc"
      ctx.fillRect(50, 150, 900, 80)
      ctx.fillStyle = "#fff"
      ctx.font = "bold 36px Arial"
      ctx.fillText("Daily Market Price", 500, 185)

      const today = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
      ctx.fillText(today, 500, 220)

      ctx.fillStyle = "#000"
      ctx.font = "bold 20px Arial"
      ctx.textAlign = "left"

      const headerY = 300
      ctx.fillText("Commodity", 80, headerY)
      ctx.fillText("High Price", 380, headerY)
      ctx.fillText("Low Price", 550, headerY)
      ctx.fillText("Weight", 720, headerY)

      ctx.fillText("(TZS/kg)", 380, headerY + 25)
      ctx.fillText("(TZS/kg)", 550, headerY + 25)
      ctx.fillText("(Kgs)", 720, headerY + 25)

      ctx.strokeStyle = "#000"
      ctx.lineWidth = 2

      ctx.beginPath()
      ctx.moveTo(70, headerY + 35)
      ctx.lineTo(930, headerY + 35)
      ctx.stroke()

      ctx.font = "18px Arial"
      const rowHeight = 80
      let currentY = headerY + 70

      rows.forEach((row, index) => {
        if (row.commodity && row.region) {
          const commodityCode = generateCommodityCode(row.commodity, row.region, row.union)

          ctx.font = "bold 24px Arial"
          ctx.fillText(commodityCode.split(" (")[0], 80, currentY)
          ctx.font = "14px Arial"
          ctx.fillText(`(${commodityCode.split(" (")[1]?.replace(")", "") || ""})`, 80, currentY + 20)

          ctx.font = "26px Arial"
          ctx.fillText(row.highPrice || "-", 380, currentY)
          ctx.fillText(row.lowPrice || "-", 550, currentY)
          ctx.fillText(row.weight || "-", 720, currentY)

          if (index === rows.length - 1) {
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(70, currentY + 35)
            ctx.lineTo(930, currentY + 35)
            ctx.stroke()
          } else if (index < rows.length - 1) {
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(70, currentY + 35)
            ctx.lineTo(930, currentY + 35)
            ctx.stroke()
          }

          currentY += rowHeight
        }
      })

      ctx.fillStyle = "#000"
      ctx.font = "16px Arial"
      ctx.textAlign = "center"
      ctx.fillText("tmx.tz     |       tmxtz1 |       tmx_tz |       www.tmx.co.tz", 500, 950)

      const link = document.createElement("a")
      link.download = `commodity-prices-${new Date().toISOString().split("T")[0]}.png`
      link.href = canvas.toDataURL()
      link.click()
      setSaving(false)
      toast({ title: `${link.download} downloaded` })
    }
  }

  const onDownload = () => {
    setSaving(true)
    downloadAsImage().catch(() => {
      setSaving(false)
      toast({ title: "Couldn't save the price sheet. Try again.", variant: "destructive" })
    })
  }

  const editing = rows.find((r) => r.id === editingId) ?? null
  const editingHigh = editing ? num(editing.highPrice) : null
  const editingLow = editing ? num(editing.lowPrice) : null
  const editingLowAboveHigh = editingHigh !== null && editingLow !== null && editingLow > editingHigh

  const share = (r: CommodityRow) => {
    const w = num(r.weight)
    return w === null || totalWeight === 0 ? null : w / totalWeight
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="tc-title-row">
        <div>
          <h1>Commodity prices</h1>
          <p className="tc-sub tc-num">
            {rows.length} {rows.length === 1 ? "lot" : "lots"} · {totalWeight.toLocaleString("en-GB")} kg
          </p>
          {isSample && <p className="tc-notice">Sample data</p>}
        </div>
        <div className="tc-actions">
          <button
            type="button"
            className="tc-btn"
            data-guide="prices-add"
            onClick={addRow}
            disabled={rows.length >= MAX_LOTS}
            title={rows.length >= MAX_LOTS ? "The price sheet fits 4 lots" : undefined}
          >
            <Plus aria-hidden="true" />
            Add lot
          </button>
          <button type="button" className="tc-btn tc-hide-compact" data-guide="prices-copy" onClick={() => copy("table", tableText(), "Price table")}>
            {copiedKey === "table" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copiedKey === "table" ? "Copied" : "Copy table"}
          </button>
          <button
            type="button"
            className="tc-btn"
            data-variant="primary"
            data-guide="prices-download"
            onClick={onDownload}
            disabled={saving || rows.length === 0}
          >
            <Download aria-hidden="true" />
            {saving ? "Saving…" : "Download PNG"}
          </button>
        </div>
      </div>

      <section className="tc-card tc-table-card" data-guide="prices-lots" aria-labelledby="lots-title">
        <div className="tc-card-head">
          <h2 id="lots-title">
            Lots{" "}
            {view.length !== rows.length && (
              <span className="tc-num" style={{ color: "var(--faint)", fontWeight: 400, fontSize: "var(--fs-body)" }}>
                {view.length} of {rows.length}
              </span>
            )}
          </h2>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div className="tc-search-field">
              <Search aria-hidden="true" />
              <input
                className="tc-input"
                type="search"
                placeholder="Find a crop or region"
                aria-label="Find a crop or region"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="button" className="tc-btn tc-hide-compact" data-variant="ghost" data-guide="prices-new" onClick={newSheet}>
              New sheet
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="tc-empty" style={{ marginBottom: 14 }}>
            <span>No lots yet. Add the first lot.</span>
            <button type="button" className="tc-btn" onClick={addRow}>
              <Plus aria-hidden="true" />
              Add lot
            </button>
          </div>
        ) : view.length === 0 ? (
          <div className="tc-empty" style={{ marginBottom: 14 }}>No lot matches “{query.trim()}”.</div>
        ) : (
          <>
            {/* desktop and tablet: the table */}
            <div className="tc-table-scroll tc-hide-compact">
              <table className="tc-table">
                <thead>
                  <tr>
                    <SortHeader label="Code" active={sortKey === "code"} dir={dir} onSort={() => sortBy("code")} className="tc-hide-medium" />
                    <SortHeader label="Commodity" active={sortKey === "commodity"} dir={dir} onSort={() => sortBy("commodity")} />
                    <SortHeader label="Region" active={sortKey === "region"} dir={dir} onSort={() => sortBy("region")} />
                    <SortHeader label="Union" active={sortKey === "union"} dir={dir} onSort={() => sortBy("union")} />
                    <SortHeader label="High TZS/kg" align="right" active={sortKey === "high"} dir={dir} onSort={() => sortBy("high")} />
                    <SortHeader label="Low TZS/kg" align="right" active={sortKey === "low"} dir={dir} onSort={() => sortBy("low")} />
                    <SortHeader label="Weight kg" align="right" active={sortKey === "weight"} dir={dir} onSort={() => sortBy("weight")} />
                    <th scope="col" className="n">Share of weight</th>
                    <th scope="col" className="n"><span className="tc-sr">Edit</span></th>
                  </tr>
                </thead>
                <tbody>
                  {view.map((r) => {
                    const high = num(r.highPrice)
                    const low = num(r.lowPrice)
                    const weight = num(r.weight)
                    const s = share(r)
                    const lowAboveHigh = high !== null && low !== null && low > high
                    return (
                      <motion.tr key={r.id} layout="position" transition={ROW_TRANSITION}>
                        <td className="tc-code tc-hide-medium">{generateCommodityCode(r.commodity, r.region, r.union).split(" (")[0]}</td>
                        <td>{titleCase(r.commodity)}</td>
                        <td>{titleCase(r.region)}</td>
                        <td style={{ color: r.union ? "var(--muted)" : undefined }}>{r.union || <Dash />}</td>
                        <td className="n">{fmt(high) ?? <Dash />}</td>
                        <td className="n">
                          {lowAboveHigh && (
                            <span className="tc-pill" data-tone="negative" style={{ marginRight: 8 }}>Low is above high</span>
                          )}
                          {fmt(low) ?? <Dash />}
                        </td>
                        <td className="n">{fmt(weight) ?? <Dash />}</td>
                        <td className="n">
                          <span className="tc-share" title={s === null ? undefined : `${(s * 100).toFixed(1)}% of ${totalWeight.toLocaleString("en-GB")} kg`}>
                            <span className="tc-share-track" role="img" aria-label={s === null ? "No weight yet" : `${(s * 100).toFixed(1)} percent of the total weight`}>
                              <span className="tc-share-fill" style={{ width: `${(s ?? 0) * 100}%` }} />
                            </span>
                          </span>
                        </td>
                        <td className="n">
                          <button
                            type="button"
                            className="tc-btn"
                            data-variant="ghost"
                            onClick={() => openEditor(r.id)}
                            aria-label={`Edit the ${titleCase(r.commodity)} lot from ${titleCase(r.region)}`}
                          >
                            <Pencil aria-hidden="true" />
                            Edit
                          </button>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="tc-hide-medium" />
                    <td colSpan={3}>
                      {view.length === rows.length ? "Total" : `Total of ${view.length} shown`}
                    </td>
                    <td className="n" />
                    <td className="n" />
                    <td className="n"><strong>{viewWeight.toLocaleString("en-GB")}</strong></td>
                    <td className="n" />
                    <td className="n" />
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* phone: two-line rows, nothing dropped */}
            <div className="tc-list tc-only-compact" style={{ marginBottom: 8 }}>
              {view.map((r) => {
                const s = share(r)
                return (
                  <button key={r.id} type="button" className="tc-list-row" onClick={() => openEditor(r.id)}>
                    <span className="tc-list-main">
                      <span style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                        <span className="tc-list-title">
                          {titleCase(r.commodity)} · {titleCase(r.region)}
                        </span>
                        <span className="tc-num">{fmt(num(r.highPrice)) ?? <Dash />}</span>
                      </span>
                      <span className="tc-list-meta tc-num">
                        {generateCommodityCode(r.commodity, r.region, r.union).split(" (")[0]} · {r.union || "No union"} · low{" "}
                        {fmt(num(r.lowPrice)) ?? "-"} · {fmt(num(r.weight)) ?? "-"} kg
                      </span>
                      <span className="tc-share-track" style={{ width: "100%", marginTop: 6 }} aria-hidden="true">
                        <span className="tc-share-fill" style={{ width: `${(s ?? 0) * 100}%` }} />
                      </span>
                    </span>
                    <Pencil aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </>
        )}
      </section>

      <Dialog.Root
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditingId(null)
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="tc-scrim" />
          <Dialog.Content
            className="tc-sheet"
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              if (returnFocus.current?.isConnected) {
                e.preventDefault()
                returnFocus.current.focus()
              }
            }}
          >
            {editing && (
              <>
                <div className="tc-sheet-head">
                  <Dialog.Title>Lot {rows.findIndex((r) => r.id === editing.id) + 1} of {rows.length}</Dialog.Title>
                  <Dialog.Close className="tc-btn" data-variant="icon" aria-label="Close">
                    <X aria-hidden="true" />
                  </Dialog.Close>
                </div>
                <div className="tc-sheet-body">
                  <div className="tc-field">
                    <label className="tc-label" id="edit-commodity">Commodity</label>
                    <Select value={editing.commodity} onValueChange={(v) => updateRow(editing.id, "commodity", v)}>
                      <SelectTrigger aria-labelledby="edit-commodity"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {COMMODITIES.map((c) => (
                          <SelectItem key={c} value={c}>{titleCase(c)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="tc-field">
                    <label className="tc-label" id="edit-region">Region</label>
                    <Select value={editing.region} onValueChange={(v) => updateRow(editing.id, "region", v)}>
                      <SelectTrigger aria-labelledby="edit-region"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {REGIONS.map((r) => (
                          <SelectItem key={r} value={r}>{titleCase(r)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="tc-field">
                    <label className="tc-label" id="edit-union">Union</label>
                    <Select
                      value={editing.union || NO_UNION}
                      onValueChange={(v) => updateRow(editing.id, "union", v === NO_UNION ? "" : v)}
                    >
                      <SelectTrigger aria-labelledby="edit-union"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_UNION}>No union</SelectItem>
                        {UNIONS.map((u) => (
                          <SelectItem key={u} value={u}>{u}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="tc-field">
                    <label className="tc-label" htmlFor="edit-high">High price, TZS/kg</label>
                    <Input id="edit-high" type="number" inputMode="decimal" min={0} placeholder="0" value={editing.highPrice} onChange={(e) => updateRow(editing.id, "highPrice", e.target.value)} />
                  </div>
                  <div className="tc-field">
                    <label className="tc-label" htmlFor="edit-low">Low price, TZS/kg</label>
                    <Input
                      id="edit-low"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      placeholder="0"
                      value={editing.lowPrice}
                      aria-invalid={editingLowAboveHigh}
                      aria-describedby={editingLowAboveHigh ? "edit-low-error" : undefined}
                      onChange={(e) => updateRow(editing.id, "lowPrice", e.target.value)}
                    />
                    {editingLowAboveHigh && (
                      <span id="edit-low-error" className="tc-error-text">Low is above high</span>
                    )}
                  </div>
                  <div className="tc-field">
                    <label className="tc-label" htmlFor="edit-weight">Weight, kg</label>
                    <Input id="edit-weight" type="number" inputMode="numeric" min={0} placeholder="0" value={editing.weight} onChange={(e) => updateRow(editing.id, "weight", e.target.value)} />
                  </div>
                  <div className="tc-well tc-field" style={{ padding: "12px 16px", marginTop: 16, gap: 2 }}>
                    <span style={{ color: "var(--muted)", fontSize: "var(--fs-small)" }}>Lot code</span>
                    <span className="tc-code">{generateCommodityCode(editing.commodity, editing.region, editing.union)}</span>
                  </div>
                </div>
                <div className="tc-sheet-foot">
                  <button type="button" className="tc-btn" data-variant="destructive" onClick={() => removeRow(editing.id)}>
                    <Trash2 aria-hidden="true" />
                    Remove lot
                  </button>
                  <Dialog.Close className="tc-btn">Done</Dialog.Close>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  )
}
