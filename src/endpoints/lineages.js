import { config } from "../config.js";
import { request } from "../http.js";

/**
 * `GET /v1/lineages:countByCollectionDate`
 *
 * Per-lineage sample counts over time, binned by collection date. Counts
 * consensus lineage calls only (abundance/wastewater calls excluded).
 *
 * `params`:
 * - `filter` — query over `samples`, joined `geo_locations` (raw names, e.g. country_name, admin1_name) and `lineages`/`lineage_systems` (lineage_name, lineage_system_name) columns. Optional.
 * - `lineage` — restrict to a single lineage (`lineages.lineage_name`); omit for all lineages. Optional.
 * - `dateBin` — `"month"`, `"week"`, or `"day"`. Defaults to `"month"` on the server.
 * - `days` — custom bin size (in days) when `dateBin` is `"day"`. Defaults to 5 on the server.
 * - `maxSpanDays` — max span (in days) between collection start and end dates. Defaults to 366 on the server.
 * - `daysBeforeToday` — only count samples whose collection midpoint is within this many days before today; must be > 0. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an object keyed by ISO date-bin string, each value an array of
 * `{ count, lineage_system, lineage }` rows (`count` is a number;
 * `lineage_system` and `lineage` are strings or `null`), or
 * `{ status, statusText, body }` on a non-2xx response.
 */
export function countByCollectionDate(baseUrl = config.baseAPIUrl, params) {
  return request(
    baseUrl,
    "/v1/lineages:countByCollectionDate",
    {
      filter: params.filter,
      lineage: params.lineage,
      date_bin: params.dateBin,
      days: params.days,
      max_span_days: params.maxSpanDays,
      days_before_today: params.daysBeforeToday,
    },
  );
}

/**
 * `GET /v1/lineages:mutationProfile`
 *
 * Get a lineage's single-nucleotide mutation spectrum: counts per ref→alt
 * substitution class and region.
 *
 * `params`:
 * - `lineage` — lineage name to compute the mutation spectrum for (`lineages.lineage_name`, e.g. BA.2). Required.
 * - `lineageSystemName` — lineage nomenclature system the lineage belongs to (`lineage_systems.lineage_system_name`, e.g. PANGO). Required.
 * - `filter` — query over all `samples` columns plus the joined `lineages`/`lineage_systems`/`samples_lineages` columns (e.g. lineage_name, lineage_system_name); geo_locations and alleles columns are NOT joined. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ ref_nt, alt_nt, region, count }` rows (`count` is a
 * number; the rest are strings), or `{ status, statusText, body }` on a non-2xx
 * response.
 */
export function mutationProfile(baseUrl = config.baseAPIUrl, params) {
  return request(
    baseUrl,
    "/v1/lineages:mutationProfile",
    {
      lineage: params.lineage,
      lineage_system_name: params.lineageSystemName,
      filter: params.filter,
    },
  );
}
