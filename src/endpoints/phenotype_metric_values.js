import { config } from "../config.js";
import { request } from "../http.js";

/**
 * `GET /v0/phenotype_metric_values:forMutationsAggregateBySampleAndCollectionDate`
 *
 * For a given phenotype metric, sum its values across each sample's mutations,
 * then summarize those per-sample sums (and per-sample amino-acid mutation
 * counts) as quartiles binned by collection date.
 *
 * `params`:
 * - `phenotypeMetricName` — name of the phenotype metric to aggregate. Required.
 * - `dateBin` — `"month"`, `"week"`, or `"day"`. Defaults to `"month"` on the server.
 * - `days` — custom bin size (in days) when `dateBin` is `"day"`. Defaults to 5 on the server.
 * - `q` — query against samples; only matching samples are included.
 * - `maxSpanDays` — max span (in days) between collection start and end dates. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of
 * `{ date, aggregate_value_q1, aggregate_value_median, aggregate_value_q3, n_aa_q1, n_aa_median, n_aa_q3 }`
 * rows, or `{ status, statusText, body }` on a non-2xx response.
 */
export function forMutationsAggregateBySampleAndCollectionDate(baseUrl = config.baseAPIUrl, params) {
  return request(
    baseUrl,
    "/v0/phenotype_metric_values:forMutationsAggregateBySampleAndCollectionDate",
    {
      phenotype_metric_name: params.phenotypeMetricName,
      date_bin: params.dateBin,
      days: params.days,
      q: params.q,
      max_span_days: params.maxSpanDays,
    },
  );
}
