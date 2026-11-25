import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Lineage endpoints.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/lineages`
 *
 * List the lineages belonging to a lineage nomenclature system.
 *
 * `params`:
 * - `lineageSystemName` — name of the system to list lineages for, matched
 *   against `lineage_systems.lineage_system_name` (e.g. `"PANGO"`). Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ lineage_id, lineage_name, lineage_system_id,
 * lineage_system_name }` rows. Throws on a non-2xx response.
 */
export function list(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages", {
    lineage_system_name: params.lineageSystemName,
  });
}

/**
 * `GET /v1/lineages:abundance`
 *
 * Get lineage abundances per sample, or abundance summary statistics,
 * optionally binned by date. Only abundance-based (non-consensus) lineage
 * calls are ever included.
 *
 * `params`:
 * - `groupBy` — date field to bin summaries by; only `"collection_date"` is
 *   supported. Omit to aggregate/list over all samples. Optional.
 * - `dateBin` — `"month"`, `"week"` or `"day"`; applies when `groupBy` is
 *   given. Defaults to `"month"` on the server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — query over all `samples` columns, plus the joined
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name),
 *   `samples_lineages` (abundance), and the `geo_locations` columns by their
 *   raw names. Optional.
 * - `summary` — if `true` return per-lineage abundance summary stats; if
 *   `false` return per-sample abundance rows (only supported when `groupBy` is
 *   omitted). Defaults to `true` on the server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * The resolved shape depends on `groupBy` and `summary`, where a *summary row*
 * is `{ lineage_name, lineage_system_name, sample_count, abundance_min,
 * abundance_q1, abundance_median, abundance_q3, abundance_max }`:
 * - `summary: true` with `groupBy` — an object keyed by date bin, each value
 *   an array of summary rows;
 * - `summary: true` without `groupBy` — a flat array of summary rows;
 * - `summary: false` — an array of `{ lineage_info, sample_id, accession,
 *   abundance }` rows, where `lineage_info` is a `{ lineage_id, lineage_name,
 *   lineage_system_id, lineage_system_name }` object.
 *
 * Throws on a non-2xx response.
 */
export function abundance(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages:abundance", {
    group_by: params.groupBy,
    date_bin: params.dateBin,
    days: params.days,
    filter: params.filter,
    summary: params.summary,
    max_span_days: params.maxSpanDays,
  });
}

/**
 * `GET /v1/lineages:countByCollectionDate`
 *
 * Per-lineage sample counts and prevalence over time, binned by collection
 * date. Counts consensus lineage calls only (abundance/wastewater calls
 * excluded).
 *
 * `params`:
 * - `filter` — query over `samples`, the joined `geo_locations` (raw names,
 *   e.g. country_name, admin1_name) and `lineages`/`lineage_systems`
 *   (lineage_name, lineage_system_name) columns. Optional.
 * - `lineage` — restrict to a single lineage (`lineages.lineage_name`); omit
 *   for all lineages. Optional.
 * - `lineageSystemName` — restrict to one lineage nomenclature system
 *   (`lineage_systems.lineage_system_name`, e.g. `"PANGO"`). A lineage name is
 *   only unique within its system, so pass this alongside `lineage` to
 *   disambiguate. Narrows the returned rows only; the per-bin totals and
 *   prevalences stay over every lineage in the system. Optional.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `daysBeforeToday` — only count samples whose collection midpoint is within
 *   this many days before today; must be > 0. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an object keyed by ISO date-bin string, each value an array of
 * `{ count, lineage_system, lineage, total, prevalence }` rows (`count` and
 * `total` are integers, `prevalence` is the lineage's share of `total`, and
 * `lineage_system`/`lineage` are strings or `null`). Throws on a non-2xx
 * response.
 */
export function countByCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages:countByCollectionDate", {
    filter: params.filter,
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    days_before_today: params.daysBeforeToday,
  });
}

/**
 * `GET /v1/lineages:mutationIncidence`
 *
 * Get the consensus mutations prevalent within a lineage above a threshold.
 *
 * `params`:
 * - `lineage` — lineage name, matched against `lineages.lineage_name` (e.g.
 *   `"BA.2"`). Required.
 * - `lineageSystemName` — nomenclature system the lineage belongs to, matched
 *   against `lineage_systems.lineage_system_name` (e.g. `"PANGO"`). Required.
 * - `changeBin` — `"nt"` to report nucleotide mutations, `"aa"` for amino-acid
 *   mutations. Required.
 * - `prevalenceThreshold` — minimum fraction of the lineage's samples carrying
 *   a mutation for it to be returned; minimum allowed 0.01. Defaults to 0.75
 *   on the server.
 * - `matchReference` — if `false` exclude changes where ref equals alt; if
 *   `true` include them. Defaults to `false` on the server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `lineages`/`lineage_systems`/`samples_lineages` columns (e.g.
 *   lineage_name, lineage_system_name). `geo_locations` columns are NOT joined
 *   here and cannot be filtered on. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to a `{ sample_count, mutation_counts }` object, where
 * `mutation_counts` is keyed by region (nt) or GFF feature (aa) and each value
 * is an array of `{ ref, alt, pos, count, prevalence }` rows. Throws on a
 * non-2xx response.
 */
export function mutationIncidence(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages:mutationIncidence", {
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
    change_bin: params.changeBin,
    prevalence_threshold: params.prevalenceThreshold,
    match_reference: params.matchReference,
    filter: params.filter,
  });
}

/**
 * `GET /v1/lineages:mutationProfile`
 *
 * Get a lineage's single-nucleotide mutation spectrum: counts and per-region
 * prevalence per ref→alt substitution class and region.
 *
 * `params`:
 * - `lineage` — lineage name to compute the spectrum for, matched against
 *   `lineages.lineage_name` (e.g. `"BA.2"`). Required.
 * - `lineageSystemName` — nomenclature system the lineage belongs to, matched
 *   against `lineage_systems.lineage_system_name` (e.g. `"PANGO"`). Required.
 * - `filter` — query over all `samples` columns plus the joined
 *   `lineages`/`lineage_systems`/`samples_lineages` columns (e.g.
 *   lineage_name, lineage_system_name). `geo_locations` and `alleles` columns
 *   are NOT joined here and cannot be filtered on. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ ref_nt, alt_nt, region, count, total, prevalence
 * }` rows (`count` and `total` are integers, `prevalence` is the substitution
 * class's share of the region's `total`; the rest are strings). Throws on a
 * non-2xx response.
 */
export function mutationProfile(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages:mutationProfile", {
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
    filter: params.filter,
  });
}

/**
 * `GET /v1/lineages:relationships`
 *
 * Get a lineage's immediate parents and children. Only one hop in each
 * direction — walk the graph yourself to reach further relatives.
 *
 * Useful for rolling sublineages up into a parent: Pango *aliases* descendant
 * names once they get long, so `B.1.617.2`'s children are named `AY.1`,
 * `AY.2`, … and no amount of name matching relates them to their parent. This
 * endpoint is the authority on that.
 *
 * `params`:
 * - `lineage` — lineage name, matched against `lineages.lineage_name` (e.g.
 *   `"B.1.1"`). Required.
 * - `lineageSystemName` — nomenclature system the lineage belongs to, matched
 *   against `lineage_systems.lineage_system_name` (e.g. `"PANGO"`). Required:
 *   a lineage name is only unique within its system.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to `{ lineage, parents, children }`, where `lineage` is the queried
 * lineage and `parents`/`children` are arrays of `{ lineage_id, lineage_name,
 * lineage_system_id, lineage_system_name }`. Relationships never cross lineage
 * systems, so relatives are always from the same system as the query. Both
 * arrays can be empty — recombinant roots such as `XFG` have no parents.
 * Throws on a non-2xx response.
 */
export function relationships(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/lineages:relationships", {
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
  });
}
