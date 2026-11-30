import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Sample endpoints.
 *
 * ## Sample row shape
 *
 * `get`, `list`, `byMutation` and `byVariant` all resolve to rows of the same
 * shape (referred to below as a *sample row*):
 *
 * `{ id, accession, bio_project, bio_sample, bio_sample_accession,
 * bio_sample_model, center_name, experiment, host, instrument, platform,
 * isolate, library_name, library_layout, library_selection, library_source,
 * organism, is_retracted, retraction_detected_date, isolation_source,
 * release_date, creation_date, version, sample_name, sra_study, serotype,
 * assay_type, avg_spot_length, bases, collection_start_date,
 * collection_end_date, geo_location_id, geo_country_name, geo_admin1_name,
 * geo_admin2_name, geo_admin3_name, ww_viral_load, ww_catchment_population,
 * ww_site_id, ww_collected_by, is_ww_sample }`
 *
 * `id`, `bases`, `geo_location_id` and `ww_catchment_population` are integers;
 * `avg_spot_length` and `ww_viral_load` are numbers; `is_retracted` and
 * `is_ww_sample` (`true` for a wastewater sample) are booleans; the rest are
 * strings. Only `accession` and `organism` are non-nullable alongside `id`,
 * `is_retracted` and `is_ww_sample`.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/sample/{sample_id}`
 *
 * Get a single sample's metadata by its numeric sample ID.
 *
 * `params`:
 * - `sampleId` — ID of the sample to retrieve. Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to one sample row (not an array). Throws on a non-2xx response.
 */
export function get(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, `/v1/sample/${encodeURIComponent(params.sampleId)}`, {});
}

/**
 * `GET /v1/samples`
 *
 * Get the samples matching a query.
 *
 * `params`:
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name, not
 *   the `geo_*` response names). Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of sample rows. Throws on a non-2xx response.
 */
export function list(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples", {
    filter: params.filter,
  });
}

/**
 * `GET /v1/samples:collectionReleaseLag`
 *
 * Get collection-to-release lag quartiles, binned by collection-midpoint date.
 *
 * `params`:
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ collection_date_bin, lag_q1, lag_median, lag_q3
 * }` rows (`collection_date_bin` is an ISO date string; the lag quartiles are
 * numbers or `null`). Throws on a non-2xx response.
 */
export function collectionReleaseLag(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples:collectionReleaseLag", {
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
  });
}

/**
 * `GET /v1/samples:byMutation`
 *
 * Get the samples carrying a consensus mutation matching a query.
 *
 * `params`:
 * - `changeBin` — `"nt"` to filter on nucleotide allele columns, `"aa"` for
 *   amino-acid columns. Defaults to `"aa"` on the server.
 * - `filter` — query over consensus-mutation columns. With `changeBin: "nt"`:
 *   all `alleles` columns (region, position_nt, ref_nt, alt_nt). With
 *   `changeBin: "aa"`: all `amino_acids` columns (position_aa, ref_aa, alt_aa,
 *   gff_feature, ref_codon, alt_codon). Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of sample rows. Throws on a non-2xx response.
 */
export function byMutation(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples:byMutation", {
    change_bin: params.changeBin,
    filter: params.filter,
  });
}

/**
 * `GET /v1/samples:byVariant`
 *
 * Get the samples carrying an intra-host variant matching a query.
 *
 * `params`:
 * - `changeBin` — `"nt"` to filter on nucleotide allele columns, `"aa"` for
 *   amino-acid columns. Defaults to `"aa"` on the server.
 * - `filter` — query over the change catalog. With `changeBin: "nt"`: all
 *   `alleles` columns (region, position_nt, ref_nt, alt_nt). With `changeBin:
 *   "aa"`: all `amino_acids` columns (position_aa, ref_aa, alt_aa,
 *   gff_feature, ref_codon, alt_codon). Required.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of sample rows. Throws on a non-2xx response.
 */
export function byVariant(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples:byVariant", {
    change_bin: params.changeBin,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/samples:count`
 *
 * Count samples grouped by field, date and/or lineage.
 *
 * `params`:
 * - `groupBy` — column to group counts by: a date field (`"collection_date"`,
 *   `"release_date"`, `"creation_date"`), `"lineage"`, or any sample column.
 *   Optionally `"lineage,<date_field>"` to also bin by date. Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`; applies when `groupBy` bins by
 *   date. Defaults to `"month"` on the server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name).
 *   Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days; applies only where collection-date binning is in
 *   effect. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * The resolved shape depends on `groupBy`:
 * - plain column or date field — an object mapping group value to count;
 * - `"lineage,<date_field>"` — an object nested date bin → lineage system →
 *   lineage → count;
 * - `"lineage"` — an array of `{ count, lineage_system, lineage }` rows.
 *
 * Throws on a non-2xx response.
 */
export function count(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples:count", {
    group_by: params.groupBy,
    date_bin: params.dateBin,
    days: params.days,
    filter: params.filter,
    max_span_days: params.maxSpanDays,
  });
}

/**
 * `GET /v1/samples:countForLineage`
 *
 * Count the samples assigned to a lineage, and all samples, per group of
 * sample columns. Each row carries both, so a lineage's share of a group is
 * `n_lineage_samples / n_total_samples`.
 *
 * `params`:
 * - `groupBy` — comma-separated sample column(s) to group counts by, e.g.
 *   `"host"` or `"host,admin1_name"`. Include `"collection_date"` to also bin
 *   by collection date. An unknown column currently fails with a 500 rather
 *   than a 400. Required.
 * - `lineageName` — lineage to count. A trailing `*` (e.g. `"XFG*"`) also
 *   counts every descendant, one row each. Descendants keep their own names,
 *   which Pango aliasing can make look unrelated: `"XFG*"` returns rows for
 *   `QF.1`, `QK.2`, … Each row counts its own lineage's samples, so summing
 *   `n_lineage_samples` across the rows counts a sample once per descendant
 *   it was called as, which can happen in abundance-based systems such as
 *   `freyja_demixed`. An unknown name resolves to `[]`. Required.
 * - `lineageSystemName` — nomenclature system `lineageName` belongs to (e.g.
 *   `"PANGO"`). A lineage name is only unique within its system; omit this and
 *   each system with a lineage of that name gets its own rows. Optional.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name). It
 *   narrows `n_total_samples` as well as the lineage counts. Lineage columns
 *   are not accepted here (400); use `lineageName` and `lineageSystemName`.
 *   Optional.
 * - `dateBin` — `"month"`, `"week"` or `"day"`; applies only when `groupBy`
 *   includes `"collection_date"`. Defaults to `"month"` on the server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days; applies only when `groupBy` includes
 *   `"collection_date"`. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ lineage_name, lineage_system_name,
 * n_lineage_samples, n_total_samples }` rows, plus one key per `groupBy`
 * column holding that group's value. `n_lineage_samples` counts the group's
 * samples assigned to the lineage; `n_total_samples` counts all of the group's
 * samples that match `filter`. Groups with no samples of the lineage are left
 * out rather than returned with a zero count.
 *
 * With `"collection_date"` in `groupBy`, rows carry the date bin in place of a
 * `collection_date` key:
 * - `dateBin` `"month"` or `"week"` — `year` and `chunk` (the month or ISO
 *   week number), both strings, e.g. `{ year: "2025", chunk: "6" }`;
 * - `dateBin` `"day"` — `bin_start` and `bin_end`, ISO timestamp strings.
 *
 * Throws on a non-2xx response.
 */
export function countForLineage(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/samples:countForLineage", {
    group_by: params.groupBy,
    lineage_name: params.lineageName,
    lineage_system_name: params.lineageSystemName,
    filter: params.filter,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
  });
}
