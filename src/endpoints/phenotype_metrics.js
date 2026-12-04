import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Phenotype metric catalog: the metrics themselves, and the GFF features each
 * one scores.
 *
 * The API groups this under the same `Phenotype Metrics` tag as the
 * `/v1/phenotypeMetricValues:*` endpoints, which live in
 * `src/endpoints/phenotype_metric_values.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/phenotypeMetrics`
 *
 * List all available phenotype metrics. Use this to discover the metric names
 * the `/v1/phenotypeMetricValues:*` endpoints accept.
 *
 * Takes no query parameters, but still accepts (and ignores) a `params`
 * argument, so every function in the package has the same shape.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ id, name, assay_type }` rows. Throws on a non-2xx
 * response.
 */
export function list(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetrics", {});
}

/**
 * `GET /v1/phenotypeMetrics:gffFeature`
 *
 * List the GFF features (genes/products) that a phenotype metric has scores
 * for, i.e. the distinct `amino_acids.gff_feature` values of the amino-acid
 * changes the metric scores. Use these as the `gffFeature` param of
 * `phenotypeMetricValues.forMutationsAggregateBySampleAndCollectionDate` and
 * `phenotypeMetricValues.forVariantsAggregateBySampleAndCollectionDate`.
 *
 * `params`:
 * - `phenotypeMetricName` — metric whose scored features are listed, matched
 *   against `phenotype_metrics.phenotype_metric_name` (e.g. `"delta_bind"`).
 *   Required.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to a sorted array of GFF feature names (`string[]`), or `[]` if the
 * metric name is unknown. Throws on a non-2xx response.
 */
export function gffFeature(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/phenotypeMetrics:gffFeature", {
    phenotype_metric_name: params.phenotypeMetricName,
  });
}
