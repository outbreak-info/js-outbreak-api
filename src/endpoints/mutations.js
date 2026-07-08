import { config } from "../config.js";
import { request } from "../http.js";

/**
 * `GET /v0/mutations:countByCollectionDateAndLineage`
 *
 * Count samples carrying a specific mutation, grouped by collection date and lineage.
 *
 * `params`:
 * - `changeBin` — `"nt"` or `"aa"`; interpret `position`/`alt` as a nucleotide or amino-acid change. Required.
 * - `position` — position of the change. Required.
 * - `alt` — alternate allele / amino acid. Required.
 * - `region` — genomic region (e.g. a segment or gene). Required.
 * - `dateBin` — `"month"`, `"week"`, or `"day"`. Defaults to `"month"` on the server.
 * - `days` — custom bin size (in days) when `dateBin` is `"day"`. Defaults to 5 on the server.
 * - `q` — query against samples; only matching samples are counted.
 * - `maxSpanDays` — max span (in days) between collection start and end dates. Defaults to 366 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to the array of result rows, or `{ status, statusText, body }` on a non-2xx response.
 */
export function countByCollectionDateAndLineage(baseUrl = config.baseAPIUrl, params) {
  return request(
    baseUrl,
    "/v0/mutations:countByCollectionDateAndLineage",
    {
      change_bin: params.changeBin,
      position: params.position,
      alt: params.alt,
      region: params.region,
      date_bin: params.dateBin,
      days: params.days,
      q: params.q,
      max_span_days: params.maxSpanDays,
    },
  );
}

/**
 * `GET /mutations:gffFeature`
 *
 * List the GFF features present in mutations.
 *
 * Takes no parameters.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of GFF feature names (`string[]`), or
 * `{ status, statusText, body }` on a non-2xx response.
 */
export function gffFeature(baseUrl = config.baseAPIUrl) {
  return request(baseUrl, "/mutations:gffFeature", {});
}

/**
 * `GET /mutations/frequency/score`
 *
 * Count samples per mutation alongside a phenotype metric value.
 *
 * `params`:
 * - `region` — GFF feature; only mutations in this region are included. Required.
 * - `metric` — phenotype metric whose values are included in the results. Required.
 * - `includeRefs` — if `true`, include mutations where ref aa = alt aa. Defaults to `false` on the server.
 * - `q` — query against samples; only matching samples are counted.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of
 * `{ ref_aa, alt_aa, position_aa, pheno_value, count }` rows, or
 * `{ status, statusText, body }` on a non-2xx response.
 */
export function frequencyScore(baseUrl = config.baseAPIUrl, params) {
  return request(
    baseUrl,
    "/mutations/frequency/score",
    {
      region: params.region,
      metric: params.metric,
      include_refs: params.includeRefs,
      q: params.q,
    },
  );
}
