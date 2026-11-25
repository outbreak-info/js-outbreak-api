import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Intra-host variant endpoints.
 *
 * An intra-host variant is a change observed *within* a sample below fixation,
 * as opposed to the consensus mutations in `src/endpoints/mutations.js`.
 * Frequency is stored as a 0.05-wide bin rather than an exact value, and
 * ingestion discards calls below frequency 0.2.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/variants`
 *
 * Get the intra-host variants matching a query.
 *
 * `params`:
 * - `changeBin` — `"nt"` to filter on and return nucleotide allele variants,
 *   `"aa"` for amino-acid variants. Defaults to `"nt"` on the server.
 * - `filter` — query over the change catalog. With `changeBin: "nt"`: all
 *   `alleles` columns (region, position_nt, ref_nt, alt_nt). With `changeBin:
 *   "aa"`: all `amino_acids` columns (position_aa, ref_aa, alt_aa,
 *   gff_feature, ref_codon, alt_codon). Read depths and the exact `alt_freq`
 *   are no longer stored and cannot be filtered on; use
 *   `minAltFreq`/`maxAltFreq` for frequency, since the bin column is a range
 *   type the filter language cannot express. Required.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency, selecting observations whose 0.05-wide bin overlaps the
 *   requested window. Optional.
 * - `maxAltFreq` — upper bound in [0, 1], with the same bin-overlap semantics.
 *   Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of rows whose shape follows `changeBin`:
 * - `"nt"` — `{ alt_freq_range, alt_freq_lower, alt_freq_upper, sample_id,
 *   allele_id, region, position_nt, ref_nt, alt_nt }`;
 * - `"aa"` — `{ alt_freq_range, alt_freq_lower, alt_freq_upper, sample_id,
 *   position_aa, ref_aa, alt_aa, gff_feature, ref_codon, alt_codon }`.
 *
 * Throws on a non-2xx response.
 */
export function list(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants", {
    change_bin: params.changeBin,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/variants:bySample`
 *
 * Get the intra-host variants for every sample matching a sample filter.
 *
 * `params`:
 * - `changeBin` — `"nt"` to return nucleotide allele variants, `"aa"` for
 *   amino-acid variants. Defaults to `"nt"` on the server.
 * - `filter` — selects which samples to return variants for: over all
 *   `samples` columns plus the joined `geo_locations` columns (raw names, e.g.
 *   admin1_name, country_name, not the `geo_*` response names). Required.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency, with 0.05-wide bin-overlap semantics. Optional.
 * - `maxAltFreq` — upper bound in [0, 1], same semantics. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to the same row shapes as `list` (keyed off `changeBin`). Throws on
 * a non-2xx response.
 */
export function bySample(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:bySample", {
    change_bin: params.changeBin,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/variants:count`
 *
 * Count intra-host variant observations, grouped by a column or by collection
 * date. Counts are of (sample, change) observations: a change is counted once
 * per sample carrying it at any intra-host frequency, not once per frequency
 * bin.
 *
 * `params`:
 * - `groupBy` — `"collection_date"` for a date-binned time series of
 *   per-change counts, or a column name to group by. The column must belong to
 *   the `changeBin` catalog: `"nt"` = `alleles` columns (region, position_nt,
 *   ref_nt, alt_nt); `"aa"` = `amino_acids` columns (gff_feature, ref_aa,
 *   position_aa, alt_aa, ref_codon, alt_codon). `"alt_freq_range"` also works,
 *   to count observations per intra-host frequency bin. Required.
 * - `changeBin` — `"nt"` or `"aa"`. Defaults to `"aa"` on the server.
 * - `dateBin` — `"month"`, `"week"` or `"day"`; applies when `groupBy` is
 *   `"collection_date"`. Defaults to `"month"` on the server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `filter` — selects which *samples* are counted: over all `samples`
 *   columns, the joined `geo_locations` columns (raw names) and the lineage
 *   columns (lineage_name, lineage_system_name). It can only narrow the sample
 *   side; use `groupBy` or `variantsFilter` to slice the change side.
 *   Optional.
 * - `variantsFilter` — narrows which changes are counted: over the `alleles`
 *   columns (`changeBin: "nt"`) or the `amino_acids` columns (`changeBin:
 *   "aa"`). Only used when `groupBy` is `"collection_date"`. Optional.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency, with 0.05-wide bin-overlap semantics. Optional.
 * - `maxAltFreq` — upper bound in [0, 1], same semantics. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an object mapping date bin → change → count when `groupBy` is
 * `"collection_date"`, otherwise an object mapping group value → count. Throws
 * on a non-2xx response.
 */
export function count(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:count", {
    group_by: params.groupBy,
    change_bin: params.changeBin,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    filter: params.filter,
    variants_filter: params.variantsFilter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/variants:freqByCollectionDate`
 *
 * Get intra-host alternate-allele frequency quartiles for each change, binned
 * by collection date.
 *
 * `params`:
 * - `changeBin` — `"nt"` to report quartiles per nucleotide allele variant,
 *   `"aa"` per amino-acid variant. Defaults to `"aa"` on the server.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `filter` — selects which *samples* are included: over all `samples`
 *   columns, the joined `geo_locations` columns (raw names) and the lineage
 *   columns (lineage_name, lineage_system_name). Variant/change columns are
 *   not filterable here — an intra-host variant is stored per change, not per
 *   sample, so the filter can only narrow the sample side. Optional.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency, with 0.05-wide bin-overlap semantics. Optional.
 * - `maxAltFreq` — upper bound in [0, 1], same semantics. Optional.
 * - `includeRefs` — if `true`, also include changes where ref equals alt.
 *   Defaults to `false` on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of rows whose shape follows `changeBin`:
 * - `"nt"` — `{ date, n, alt_freq_q1, alt_freq_median, alt_freq_q3, region,
 *   ref_nt, position_nt, alt_nt }`;
 * - `"aa"` — `{ date, n, alt_freq_q1, alt_freq_median, alt_freq_q3,
 *   gff_feature, ref_aa, position_aa, alt_aa }`.
 *
 * Throws on a non-2xx response.
 */
export function freqByCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:freqByCollectionDate", {
    change_bin: params.changeBin,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
    include_refs: params.includeRefs,
  });
}

/**
 * `GET /v1/variants:sampleFrequency`
 *
 * Get the intra-host frequency of one change in each sample carrying it. The
 * per-sample counterpart of `mutations.sampleCount`, which counts samples
 * rather than listing them.
 *
 * Frequency is a 0.05-wide bin, not an exact value: the database stopped
 * recording exact `alt_freq`. Ingestion also discards intra-host calls below
 * frequency 0.2, so a sample carrying the change more faintly than that is
 * absent rather than present with a low frequency.
 *
 * `params`:
 * - `aa` — amino-acid change to report, as `gff_feature:ref<pos>alt` (e.g.
 *   `"S:E484K"`). Provide `aa` or `nt`, not both.
 * - `nt` — nucleotide change to report, as `region:ref<pos>alt` (e.g.
 *   `"NC_045512.2:C21T"`). Provide `aa` or `nt`, not both.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ sample_id, accession, alt_freq_range,
 * alt_freq_lower, alt_freq_upper }` rows. Throws on a non-2xx response.
 */
export function sampleFrequency(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:sampleFrequency", {
    aa: params.aa,
    nt: params.nt,
  });
}

/**
 * `GET /v1/variants:countByPhenotypeScore`
 *
 * Count samples per intra-host amino-acid variant, alongside a phenotype
 * metric value for that change.
 *
 * `params`:
 * - `region` — GFF feature (gene/product) to restrict amino-acid variants to.
 *   Required.
 * - `metric` — phenotype metric name whose value is reported per amino-acid
 *   change. Required.
 * - `includeRefs` — if `true`, also include changes where ref aa equals alt
 *   aa. Defaults to `false` on the server.
 * - `filter` — restricts which samples are counted: over all `samples` columns
 *   plus the joined `geo_locations` columns (raw names, e.g. admin1_name,
 *   country_name). Optional.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency, with 0.05-wide bin-overlap semantics. Optional.
 * - `maxAltFreq` — upper bound in [0, 1], same semantics. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ ref_aa, alt_aa, position_aa, pheno_value, count
 * }` rows. Throws on a non-2xx response.
 */
export function countByPhenotypeScore(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:countByPhenotypeScore", {
    region: params.region,
    metric: params.metric,
    include_refs: params.includeRefs,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/variants:mutationLag`
 *
 * Get the amino-acid changes seen as intra-host variants *before* they
 * appeared as consensus mutations, keyed by GFF feature. The mirror of
 * `mutations.variantLag`.
 *
 * `params`:
 * - `lineage` — lineage name to restrict samples to (e.g. `"BA.1"`). Required.
 * - `lineageSystemName` — name of the lineage nomenclature system the lineage
 *   belongs to (e.g. `"PANGO"`). Required.
 * - `filter` — narrows which of the lineage's samples are considered: over all
 *   `samples` columns plus the joined `geo_locations` columns (raw names, e.g.
 *   admin1_name, country_name). Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an object keyed by GFF feature, each value an array of `{
 * variants_start_date, mutations_start_date, lag, ref, pos, alt }` rows (`lag`
 * and `pos` are integers; the dates are ISO date strings). Throws on a non-2xx
 * response.
 */
export function mutationLag(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/variants:mutationLag", {
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
    filter: params.filter,
  });
}
