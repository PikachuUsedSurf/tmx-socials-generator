// CONNECT THE TMX LIVE PRICES HERE.
//
// Replace `null` below with a function that calls the API and returns a list of prices. For example:
//
//   export const fetchLivePrices: PriceSource | null = async () => {
//     const response = await fetch("https://the-api-address/prices");
//     if (!response.ok) throw new Error(`Prices answered ${response.status}`);
//     const rows = await response.json();
//     return rows.map((row) => ({
//       id: row.id,                  // anything unique
//       commodity: row.commodity,    // "Chickpeas"
//       location: row.location,      // "Simiyu"
//       code: row.code,              // "CP"
//       price: Number(row.price),    // TZS per kg
//       change: Number(row.change),  // above 0 is green, below 0 is red
//     }));
//   };
//
// Every ticker then shows the live prices and checks for new ones each minute. If the API stops
// answering, the last prices stay up; before the first answer, the typed-in prices are shown.
// If the API needs a secret key, call it from a route in src/app/api instead, so the key stays on the server.
import { useEffect, useState } from "react";
import type { Price } from "./show";

type PriceSource = () => Promise<Price[]>;

export const fetchLivePrices: PriceSource | null = null;

const REFRESH_MS = 60_000;

export function usePrices(typedIn: Price[]): Price[] {
  const [live, setLive] = useState<Price[] | null>(null);
  useEffect(() => {
    const source = fetchLivePrices as PriceSource | null;
    if (!source) return;
    let open = true;
    const refresh = () =>
      source().then(
        (prices) => {
          if (open) setLive(prices);
        },
        (error) => console.error("Live prices:", error),
      );
    void refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    return () => {
      open = false;
      clearInterval(timer);
    };
  }, []);
  return live ?? typedIn;
}
