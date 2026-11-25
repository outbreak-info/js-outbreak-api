import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Wastewater endpoints.
 *
 * These cover the wastewater surveillance slice of the data: samples carrying
 * abundance-based lineage calls, plus the sampling-site metadata
 * (`ww_site_id`, `ww_viral_load`, `ww_catchment_population`, `ww_collected_by`).
 *
 * Function names are prefixed by the path group they belong to —
 * `lineages*` for `/v1/wastewater/lineages:*` and `samples*` for
 * `/v1/wastewater/samples:*` — so that both groups can live in this one file.
 * The client exposes them as `client.wastewater.lineages.*` and
 * `client.wastewater.samples.*`.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/wastewater/lineages:abundancesBySample`
 *
 * Get per-sample wastewater lineage abundances, with the sampling-site
 * metadata. One row per (sample, lineage) call. Unlike `lineages.abundance`
 * this is not restricted to abundance-based calls, so consensus calls appear
 * here with a `null` abundance.
 *
 * `params`:
 * - `filter` — query over all `samples` columns (including the wastewater
 *   ones: ww_viral_load, ww_catchment_population, ww_site_id, ww_collected_by,
 *   census_region), the joined `geo_locations` columns (raw names, e.g.
 *   admin1_name, country_name) and the `lineages` columns (lineage_name).
 *   Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ accession, admin1_name, ww_collected_by,
 * ww_site_id, lineage_name, abundance, ww_viral_load, ww_catchment_population,
 * collection_start_date }` rows. Throws on a non-2xx response.
 */
export function lineagesAbundancesBySample(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/wastewater/lineages:abundancesBySample", {
    filter: params.filter,
  });
}

/**
 * `GET /v1/wastewater/lineages:averageAbundancesByLocation`
 *
 * Get population-weighted average lineage abundances by location and week.
 * Abundances are weighted by each site's catchment population before being
 * averaged, so a large catchment counts for more than a small one. Bins are
 * ISO weeks over the collection-window midpoint.
 *
 * `params`:
 * - `geoBin` — geographic grouping: `"admin1_name"` (state/province) or
 *   `"census_region"`. With `"census_region"` the response's `geo_admin1_name`
 *   is always `null`, and a `filter` mentioning admin1_name is rejected with a
 *   400 rather than silently ignored. Defaults to `"admin1_name"` on the
 *   server.
 * - `lineage` — lineage name to report. A trailing `*` (e.g. `"B.1.1.7*"`)
 *   aggregates the lineage together with all of its descendants into one
 *   series, and the response's `lineage_name` keeps the `*`. Omit to get every
 *   lineage separately. Optional.
 * - `filter` — query over all `samples` columns (including the wastewater
 *   ones), the joined `geo_locations` columns (raw names, e.g. admin1_name,
 *   country_name) and the `lineages` columns (lineage_name). Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `lineageSystemName` — limit results to a single lineage system. Highly
 *   recommended with a `*` wildcard in `lineage`: several systems may have
 *   identically-named lineages, and without this they are all counted
 *   together. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ year, chunk, epiweek, week_start, week_end,
 * lineage_name, lineage_system_name, census_region, geo_admin1_name,
 * sample_count, mean_viral_load, mean_catchment_size, mean_lineage_prevalence
 * }` rows, where `mean_lineage_prevalence` is this lineage's share of the
 * bin's total weighted abundance. Throws on a non-2xx response.
 */
export function lineagesAverageAbundancesByLocation(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/wastewater/lineages:averageAbundancesByLocation", {
    geo_bin: params.geoBin,
    lineage: params.lineage,
    filter: params.filter,
    max_span_days: params.maxSpanDays,
    lineage_system_name: params.lineageSystemName,
  });
}

/**
 * `GET /v1/wastewater/lineages:count`
 *
 * Count samples per lineage, over the samples that carry abundance data.
 *
 * `params`:
 * - `filter` — query over all `samples` columns (including the wastewater
 *   ones), the joined `geo_locations`, `samples_lineages` and `lineages`
 *   columns. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an object mapping lineage name → sample count. Throws on a
 * non-2xx response.
 */
export function lineagesCount(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/wastewater/lineages:count", {
    filter: params.filter,
  });
}

/**
 * `GET /v1/wastewater/samples:count`
 *
 * Count the samples that carry abundance data, grouped by a column. Only
 * samples with a non-null abundance are counted, i.e. those with an
 * abundance-based lineage call. Use `samples.count` to count samples without
 * that restriction.
 *
 * `params`:
 * - `groupBy` — column to group counts by: any `samples` or joined
 *   `geo_locations` column, e.g. `"admin1_name"` or `"ww_site_id"`. Required.
 * - `filter` — query over all `samples` columns (including the wastewater
 *   ones), the joined `geo_locations` and `samples_lineages` columns.
 *   Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an object mapping group value → sample count. Throws on a
 * non-2xx response.
 */
export function samplesCount(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/wastewater/samples:count", {
    group_by: params.groupBy,
    filter: params.filter,
  });
}

/**
 * `GET /v1/wastewater/samples:latest`
 *
 * Get the most recently collected sample(s), to show how current the data is.
 * Returns every sample tied for the latest `collection_start_date`, so this is
 * a list rather than a single object. Samples with no collection date are
 * excluded.
 *
 * `params`:
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name, not
 *   the `geo_*` response names). The filter narrows the field the maximum is
 *   taken over, so `"admin1_name = California"` returns California's latest
 *   sample rather than nothing. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of sample rows (the shape documented in
 * `src/endpoints/samples.js`). Throws on a non-2xx response.
 */
export function samplesLatest(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/wastewater/samples:latest", {
    filter: params.filter,
  });
}
