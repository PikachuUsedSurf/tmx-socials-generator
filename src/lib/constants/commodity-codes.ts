// Lot codes for the price sheet and the region code builder.
// Moved unchanged from src/app/commodity-price/page.tsx so both tools share one source.

export const COMMODITIES = [
  "COFFEE",
  "SESAME",
  "SOYA",
  "BEAN",
  "COCOA",
  "CHICK PEA",
  "PIGEON PEA",
  "CASHEW",
  "COTTON",
  "SUNFLOWER",
  "GROUNDNUT",
  "GEMSTONE",
  "GREEN GRAM",
] as const;

export const REGIONS = [
  "SINGIDA",
  "MBEYA",
  "MANYARA",
  "RUVUMA",
  "MTWARA",
  "DODOMA",
  "LINDI",
  "MOROGORO",
  "PWANI",
  "ARUSHA",
  "DAR ES SALAAM",
  "GEITA",
  "IRINGA",
  "KAGERA",
  "KATAVI",
  "KIGOMA",
  "KILIMANJARO",
  "MARA",
  "MWANZA",
  "NJOMBE",
  "PEMBA",
  "RUKWA",
  "SHINYANGA",
  "SIMIYU",
  "SONGWE",
  "TABORA",
  "TANGA",
  "ZANZIBAR",
] as const;

export const UNIONS = [
  "TANECU",
  "DODOMA CC",
  "KONDOA",
  "KICU",
  "MTWARA COOP",
  "LINDI UNION",
  "MOROGORO FARMERS",
  "PWANI COOP",
  "ARUSHA UNION",
  "MBEYA FARMERS",
  "SINGIDA COOP",
] as const;

export const COMMODITY_CODES: Record<string, string> = {
  COFFEE: "CF",
  SESAME: "SS",
  SOYA: "SY",
  BEAN: "BN",
  COCOA: "CC",
  "CHICK PEA": "CP",
  "PIGEON PEA": "PP",
  CASHEW: "CW",
  COTTON: "CT",
  SUNFLOWER: "SF",
  GROUNDNUT: "GN",
  GEMSTONE: "GM",
  "GREEN GRAM": "GG",
};

export const REGION_CODES: Record<string, string> = {
  SINGIDA: "SING",
  MBEYA: "MBEY",
  MANYARA: "MANY",
  RUVUMA: "RUVU",
  MTWARA: "MTWR",
  DODOMA: "DDM",
  LINDI: "LIND",
  MOROGORO: "MORO",
  PWANI: "PWAN",
  ARUSHA: "ARUS",
  "DAR ES SALAAM": "DSM",
  GEITA: "GEIT",
  IRINGA: "IRIN",
  KAGERA: "KAGE",
  KATAVI: "KATA",
  KIGOMA: "KIGO",
  KILIMANJARO: "KILI",
  MARA: "MARA",
  MWANZA: "MWAN",
  NJOMBE: "NJOM",
  PEMBA: "PEMB",
  RUKWA: "RUKW",
  SHINYANGA: "SHIN",
  SIMIYU: "SIMI",
  SONGWE: "SONG",
  TABORA: "TABO",
  TANGA: "TANG",
  ZANZIBAR: "ZANZ",
};

export function generateCommodityCode(commodity: string, region: string, union: string) {
  if (!commodity || !region) return "";
  const commodityCode = COMMODITY_CODES[commodity] || commodity.slice(0, 2).toUpperCase();
  const regionCode = REGION_CODES[region] || region.slice(0, 4).toUpperCase();
  const commodityName = commodity.charAt(0) + commodity.slice(1).toLowerCase();
  const regionName = region.charAt(0) + region.slice(1).toLowerCase();

  if (union) {
    return `${commodityCode}-${regionCode} (${commodityName} - ${union} - ${regionName})`;
  }
  return `${commodityCode}-${regionCode} (${commodityName} - ${regionName})`;
}

/** "Dar es salaam" style: the capitalisation generateCommodityCode uses */
export function titleCase(name: string): string {
  return name.charAt(0) + name.slice(1).toLowerCase();
}
