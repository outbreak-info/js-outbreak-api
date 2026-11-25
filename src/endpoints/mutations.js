import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Consensus mutation endpoints.
 *
 * A consensus mutation is a change fixed in a sample's consensus sequence, as
 * opposed to the sub-consensus intra-host variants in
 * `src/endpoints/variants.js`.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/mutations`
 *
 * Get the consensus mutations matching a query.
 *
 * `params`:
 * - `changeBin` — `"nt"` to filter on and return nucleotide allele mutations,
 *   `"aa"` for amino-acid mutations. Defaults to `"nt"` on the server.
 * - `filter` — query over consensus-mutation columns. With `changeBin: "nt"`:
 *   all `alleles` columns (region, position_nt, ref_nt, alt_nt). With
 *   `changeBin: "aa"`: all `amino_acids` columns (position_aa, ref_aa, alt_aa,
 *   gff_feature, ref_codon, alt_codon). Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of rows whose shape follows `changeBin`:
 * - `"nt"` — `{ sample_id, allele_id, region, position_nt, ref_nt, alt_nt }`;
 * - `"aa"` — `{ sample_id, position_aa, ref_aa, alt_aa, gff_feature,
 *   ref_codon, alt_codon }`.
 *
 * Throws on a non-2xx response.
 */
export function list(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations", {
    change_bin: params.changeBin,
    filter: params.filter,
  });
}

/**
 * `GET /v1/mutations:bySample`
 *
 * Get the consensus mutations for every sample matching a sample filter.
 *
 * `params`:
 * - `changeBin` — `"nt"` to return nucleotide allele mutations, `"aa"` for
 *   amino-acid mutations. Defaults to `"nt"` on the server.
 * - `filter` — selects which samples to return mutations for: over all
 *   `samples` columns plus the joined `geo_locations` columns (raw names, e.g.
 *   admin1_name, country_name, not the `geo_*` response names). Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to the same row shapes as `list` (keyed off `changeBin`). Throws on
 * a non-2xx response.
 */
export function bySample(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:bySample", {
    change_bin: params.changeBin,
    filter: params.filter,
  });
}

/**
 * `GET /v1/mutations:sampleCount`
 *
 * Count the samples carrying one specific consensus mutation. The aggregate
 * counterpart of `variants.sampleFrequency`, which lists samples instead.
 *
 * `params`:
 * - `aa` — amino-acid change to count, as `gff_feature:ref<pos>alt` (e.g.
 *   `"S:E484K"`). Provide `aa` or `nt`, not both.
 * - `nt` — nucleotide change to count, as `region:ref<pos>alt` (e.g.
 *   `"NC_045512.2:C21T"`). Provide `aa` or `nt`, not both.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ sample_count, amino_sub_id }` rows
 * (`sample_count` is an integer; `amino_sub_id` is an integer or `null`).
 * Throws on a non-2xx response.
 */
export function sampleCount(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:sampleCount", {
    aa: params.aa,
    nt: params.nt,
  });
}

/**
 * `GET /v1/mutations:gffFeatures`
 *
 * List the distinct GFF feature (gene/product) names.
 *
 * Takes no query parameters, but still accepts (and ignores) a `params`
 * argument, so every function in the package has the same shape.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of GFF feature names (`string[]`). Throws on a non-2xx
 * response.
 */
export function gffFeatures(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:gffFeatures", {});
}

/**
 * `GET /v1/mutations:count`
 *
 * Count consensus mutations, grouped by a column or by collection date.
 *
 * `params`:
 * - `groupBy` — `"collection_date"` for a date-binned time series of
 *   per-mutation counts, or a column name to group by. The column must belong
 *   to the `changeBin` catalog: `"nt"` = `alleles` columns (region,
 *   position_nt, ref_nt, alt_nt); `"aa"` = `amino_acids` columns (gff_feature,
 *   ref_aa, position_aa, alt_aa, ref_codon, alt_codon). Required.
 * - `changeBin` — `"nt"` or `"aa"`. Defaults to `"aa"` on the server.
 * - `dateBin` — `"month"`, `"week"` or `"day"`; applies when `groupBy` is
 *   `"collection_date"`. Defaults to `"month"` on the server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `filter` — selects which samples are counted: over all `samples` columns
 *   plus the joined `geo_locations` columns (raw names). With `groupBy:
 *   "collection_date"` the lineage columns (lineage_name, lineage_system_name)
 *   are also available; with any other `groupBy` they return 400. Change
 *   columns go in `mutationsFilter`, not here. Optional.
 * - `mutationsFilter` — narrows which changes are counted: over the change
 *   columns (nt: region, ref_nt, position_nt, alt_nt; aa: gff_feature, ref_aa,
 *   position_aa, alt_aa, ref_codon, alt_codon). Only used when `groupBy` is
 *   `"collection_date"`. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an object mapping date bin → mutation → count when `groupBy` is
 * `"collection_date"`, otherwise an object mapping group value → count. Throws
 * on a non-2xx response.
 */
export function count(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:count", {
    group_by: params.groupBy,
    change_bin: params.changeBin,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    filter: params.filter,
    mutations_filter: params.mutationsFilter,
  });
}

/**
 * `GET /v1/mutations:variantLag`
 *
 * Get the amino-acid changes seen as consensus mutations *before* they
 * appeared as intra-host variants, keyed by GFF feature. The mirror of
 * `variants.mutationLag`.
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
export function variantLag(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:variantLag", {
    lineage: params.lineage,
    lineage_system_name: params.lineageSystemName,
    filter: params.filter,
  });
}

/**
 * `GET /v1/mutations:countByPhenotypeScore`
 *
 * Count samples per consensus amino-acid mutation, alongside a phenotype
 * metric value for that change.
 *
 * `params`:
 * - `region` — GFF feature (gene/product) to restrict amino-acid mutations to.
 *   Required.
 * - `metric` — phenotype metric name whose value is reported per amino-acid
 *   change. Required.
 * - `includeRefs` — if `true`, also include changes where ref aa equals alt
 *   aa. Defaults to `false` on the server.
 * - `filter` — restricts which samples are counted: over all `samples` columns,
 *   the joined `geo_locations` columns (raw names, e.g. admin1_name,
 *   country_name, not the `geo_*` response names) and the joined `lineages` /
 *   `lineage_systems` / `samples_lineages` columns (e.g. lineage_name,
 *   lineage_system_name). Optional.
 *
 * Supplying a `filter` narrows the sample pool beyond the filter itself: only
 * non-wastewater samples that carry a lineage assignment are counted. Omitting
 * it counts every sample, so the two are not directly comparable.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ ref_aa, alt_aa, position_aa, pheno_value, count
 * }` rows. Throws on a non-2xx response.
 */
export function countByPhenotypeScore(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:countByPhenotypeScore", {
    region: params.region,
    metric: params.metric,
    include_refs: params.includeRefs,
    filter: params.filter,
  });
}

/**
 * `GET /v1/mutations:countByCollectionDateAndLineage`
 *
 * Count samples carrying one specific consensus mutation, binned by collection
 * date and lineage.
 *
 * `params`:
 * - `changeBin` — `"nt"` if the specified change is a nucleotide allele
 *   mutation, `"aa"` if it is an amino-acid mutation. Required.
 * - `position` — 1-based position of the change: `position_nt` (nt) or
 *   `position_aa` (aa). Required.
 * - `alt` — alternate (mutant) nucleotide (nt) or amino acid (aa). Required.
 * - `region` — with `changeBin: "nt"`, the genomic region/segment
 *   (`alleles.region`); with `changeBin: "aa"`, the GFF feature / gene
 *   (`amino_acids.gff_feature`). Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — restricts which samples are counted: over all `samples` columns
 *   plus the joined `lineages` columns (e.g. lineage_name). No geo columns are
 *   joined here. Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of rows whose shape follows `changeBin`:
 * - `"nt"` — `{ date, n, lineage_name, region, ref_nt, position_nt, alt_nt }`;
 * - `"aa"` — `{ date, n, lineage_name, gff_feature, ref_aa, position_aa,
 *   alt_aa }`.
 *
 * Throws on a non-2xx response.
 */
export function countByCollectionDateAndLineage(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/mutations:countByCollectionDateAndLineage", {
    change_bin: params.changeBin,
    position: params.position,
    alt: params.alt,
    region: params.region,
    date_bin: params.dateBin,
    days: params.days,
    filter: params.filter,
    max_span_days: params.maxSpanDays,
  });
}
