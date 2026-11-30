import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Phenotype metric value endpoints.
 *
 * A phenotype metric scores amino-acid substitutions (e.g. `delta_bind`).
 * These endpoints summarize those scores over the substitutions actually
 * observed, either in consensus mutations (`forMutations…`/`byMutations…`) or
 * intra-host variants (`forVariants…`/`byVariants…`). List the available metric
 * names with `phenotypeMetrics.list`.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/phenotypeMetricValues:countMutationsByCollectionDate`
 *
 * Count phenotype-scored consensus mutations at or above a threshold, binned
 * by collection date.
 *
 * `params`:
 * - `phenotypeMetricName` — metric to score amino-acid changes by, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 * - `phenotypeMetricValueThreshold` — threshold on the metric value; `n_gte`
 *   counts scored amino-acid changes whose value is >= this. Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ date, n, n_gte }` rows, where `n` is the total
 * scored changes in the bin and `n_gte` those meeting the threshold. Throws on
 * a non-2xx response.
 */
export function countMutationsByCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetricValues:countMutationsByCollectionDate", {
    phenotype_metric_name: params.phenotypeMetricName,
    phenotype_metric_value_threshold: params.phenotypeMetricValueThreshold,
    date_bin: params.dateBin,
    days: params.days,
    filter: params.filter,
    max_span_days: params.maxSpanDays,
  });
}

/**
 * `GET /v1/phenotypeMetricValues:countVariantsByCollectionDate`
 *
 * Count phenotype-scored intra-host variants at or above a threshold, binned
 * by collection date.
 *
 * `params`:
 * - `phenotypeMetricName` — metric to score amino-acid changes by, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 * - `phenotypeMetricValueThreshold` — threshold on the metric value; `n_gte`
 *   counts scored amino-acid changes whose value is >= this. Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — selects which samples are binned: over all `samples` columns,
 *   the joined `geo_locations` columns (raw names) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   Amino-acid columns are not filterable — the metric already selects which
 *   changes are counted. Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ date, n, n_gte }` rows. Throws on a non-2xx
 * response.
 */
export function countVariantsByCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetricValues:countVariantsByCollectionDate", {
    phenotype_metric_name: params.phenotypeMetricName,
    phenotype_metric_value_threshold: params.phenotypeMetricValueThreshold,
    date_bin: params.dateBin,
    days: params.days,
    filter: params.filter,
    max_span_days: params.maxSpanDays,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET
 * /v1/phenotypeMetricValues:forMutationsAggregateBySampleAndCollectionDate`
 *
 * Per-collection-date quartiles of each sample's consensus-mutation phenotype
 * load: the metric summed across the sample's mutations, and the sample's
 * distinct scored amino-acid count.
 *
 * `params`:
 * - `phenotypeMetricName` — metric to score amino-acid changes by, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name).
 *   Lineage columns are NOT accepted here — use `lineagesFilter` instead.
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 * - `lineagesFilter` — query over the lineage tables; `lineage_name` and
 *   `lineage_system_name` are the useful columns, and `lineage_name` accepts
 *   the `*` descendant wildcard (see the filter note). When set, only samples
 *   with a matching lineage assignment are counted. Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `gffFeature` — return only this GFF feature (`amino_acids.gff_feature`,
 *   e.g. `"YP_009724390.1_NC_045512.2"` for spike); omit for one row per
 *   feature. List valid values with `discovery.distinctValues({ field:
 *   "gff_feature" })`, adding `search` to narrow them (e.g. `"spike"`). That
 *   lists every feature, not only those the metric scores; a feature the
 *   metric doesn't score resolves to `[]`, as does an unknown one. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ date, gff_feature, aggregate_value_q1,
 * aggregate_value_median, aggregate_value_q3, n_aa_q1, n_aa_median, n_aa_q3 }`
 * rows, one per date bin and feature (every quartile is a number or `null`).
 * Throws on a non-2xx response.
 */
export function forMutationsAggregateBySampleAndCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(
    baseUrl,
    "/v1/phenotypeMetricValues:forMutationsAggregateBySampleAndCollectionDate",
    {
      phenotype_metric_name: params.phenotypeMetricName,
      date_bin: params.dateBin,
      days: params.days,
      filter: params.filter,
      lineages_filter: params.lineagesFilter,
      max_span_days: params.maxSpanDays,
      gff_feature: params.gffFeature,
    },
  );
}

/**
 * `GET
 * /v1/phenotypeMetricValues:forVariantsAggregateBySampleAndCollectionDate`
 *
 * Per-collection-date quartiles of each sample's intra-host-variant phenotype
 * load: the metric summed across the sample's variants, and the sample's
 * distinct scored amino-acid count.
 *
 * `params`:
 * - `phenotypeMetricName` — metric to score amino-acid changes by, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 * - `gffFeature` — return only this GFF feature (`amino_acids.gff_feature`,
 *   e.g. `"YP_009724390.1_NC_045512.2"` for spike); omit for one row per
 *   feature. List valid values with `discovery.distinctValues({ field:
 *   "gff_feature" })`, adding `search` to narrow them (e.g. `"spike"`). That
 *   lists every feature, not only those the metric scores. An unknown feature
 *   resolves to `[]`. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ date, gff_feature, aggregate_value_q1,
 * aggregate_value_median, aggregate_value_q3, n_aa_q1, n_aa_median, n_aa_q3 }`
 * rows, one per date bin and feature (every quartile is a number or `null`).
 * Throws on a non-2xx response.
 */
export function forVariantsAggregateBySampleAndCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(
    baseUrl,
    "/v1/phenotypeMetricValues:forVariantsAggregateBySampleAndCollectionDate",
    {
      phenotype_metric_name: params.phenotypeMetricName,
      date_bin: params.dateBin,
      days: params.days,
      filter: params.filter,
      max_span_days: params.maxSpanDays,
      min_alt_freq: params.minAltFreq,
      max_alt_freq: params.maxAltFreq,
      gff_feature: params.gffFeature,
    },
  );
}

/**
 * `GET /v1/phenotypeMetricValues:byMutationsQuantile`
 *
 * Get the value of a phenotype metric at a given quantile across the
 * substitutions seen in consensus.
 *
 * `params`:
 * - `phenotypeMetricName` — metric whose value distribution is quantiled,
 *   matched against `phenotype_metrics.phenotype_metric_name` (e.g.
 *   `"delta_bind"`). Required.
 * - `quantile` — quantile in [0, 1] (e.g. 0.5 for the median), evaluated with
 *   `percentile_disc` over the non-zero scored-substitution values. Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to a `{ quantile, phenotype_metric_value }` object (echoing back
 * the requested quantile). `phenotype_metric_value` is `null` if the metric
 * name is unknown or if no substitution it scores has been seen in consensus.
 * Throws on a non-2xx response.
 */
export function byMutationsQuantile(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetricValues:byMutationsQuantile", {
    phenotype_metric_name: params.phenotypeMetricName,
    quantile: params.quantile,
  });
}

/**
 * `GET /v1/phenotypeMetricValues:byVariantsQuantile`
 *
 * Get the value of a phenotype metric at a given quantile across the
 * substitutions seen intra-host.
 *
 * `params`:
 * - `phenotypeMetricName` — metric whose value distribution is quantiled,
 *   matched against `phenotype_metrics.phenotype_metric_name` (e.g.
 *   `"delta_bind"`). Required.
 * - `quantile` — quantile in [0, 1] (e.g. 0.5 for the median), evaluated with
 *   `percentile_disc` over the non-zero scored-substitution values. Required.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to a `{ quantile, phenotype_metric_value }` object (echoing back
 * the requested quantile). `phenotype_metric_value` is `null` if the metric
 * name is unknown or if no substitution it scores has ever been seen
 * intra-host. Throws on a non-2xx response.
 */
export function byVariantsQuantile(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetricValues:byVariantsQuantile", {
    phenotype_metric_name: params.phenotypeMetricName,
    quantile: params.quantile,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/phenotypeMetricValues:minAndMaxValues`
 *
 * Get the `[min, max]` values of a phenotype metric.
 *
 * `params`:
 * - `phenotypeMetricName` — metric whose value range is returned, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to a two-element `[min, max]` array of numbers, or `[null, null]`
 * if the metric name is unknown. Throws on a non-2xx response.
 */
export function minAndMaxValues(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetricValues:minAndMaxValues", {
    phenotype_metric_name: params.phenotypeMetricName,
  });
}
