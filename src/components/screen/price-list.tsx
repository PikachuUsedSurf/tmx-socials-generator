"use client";

import { Plus, Trash2 } from "lucide-react";
import { CROP_NAMES_EN } from "@/lib/constants/crops";
import { fetchLivePrices } from "@/lib/screen/live-prices";
import { newId, type Price } from "@/lib/screen/show";
import { NumberField, TextField } from "./fields";

/** The typed-in prices, shared by every ticker */
export function PriceList({ prices, onChange }: { prices: Price[]; onChange: (edit: (prices: Price[]) => Price[]) => void }) {
  const edit = (id: string, fields: Partial<Price>) =>
    onChange((list) => list.map((p) => (p.id === id ? { ...p, ...fields } : p)));
  return (
    <section className="tc-screen-group" aria-labelledby="screen-prices">
      <h3 id="screen-prices">Prices</h3>
      <p className="tc-screen-hint">
        {fetchLivePrices
          ? "Live prices are connected. These are shown only until the first live prices arrive."
          : "TZS per kg. Every ticker shows this list. Use a minus for a price that went down."}
      </p>
      <datalist id="screen-crops">
        {Object.values(CROP_NAMES_EN).map((name) => <option key={name} value={name} />)}
      </datalist>
      {prices.length > 0 && (
        <div className="tc-screen-prices">
          <div className="tc-screen-price" aria-hidden="true">
            <span>Commodity</span><span>Location</span><span>Code</span><span>Price</span><span>Change</span><span />
          </div>
          {prices.map((p) => (
            <div key={p.id} className="tc-screen-price">
              <TextField hideLabel label="Commodity" list="screen-crops" value={p.commodity} onChange={(commodity) => edit(p.id, { commodity })} />
              <TextField hideLabel label="Location" value={p.location} onChange={(location) => edit(p.id, { location })} />
              <TextField hideLabel label="Code" value={p.code} onChange={(code) => edit(p.id, { code })} />
              <NumberField hideLabel label="Price" min={0} max={100_000_000} value={p.price} onChange={(price) => edit(p.id, { price })} />
              <NumberField hideLabel label="Change" min={-100_000_000} max={100_000_000} value={p.change} onChange={(change) => edit(p.id, { change })} />
              <button
                type="button"
                className="tc-btn"
                data-variant="icon"
                aria-label={`Delete the price for ${p.commodity || "this row"}`}
                onClick={() => onChange((list) => list.filter((other) => other.id !== p.id))}
              >
                <Trash2 aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div>
        <button
          type="button"
          className="tc-btn"
          onClick={() => onChange((list) => [...list, { id: newId(), commodity: "", location: "", code: "", price: 0, change: 0 }])}
        >
          <Plus aria-hidden="true" />
          Add price
        </button>
      </div>
    </section>
  );
}
