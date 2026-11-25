import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Annotation endpoints.
 *
 * Annotations attach a functional *effect* (`effects.detail`) to an amino-acid
 * substitution. These endpoints report how often the annotated amino acids
 * carrying a given effect turn up in consensus mutations or intra-host
 * variants. Use `effects` to enumerate the valid `effectDetail` values.
 *
 * `filter` params use the API's filter mini-language — see the note in
 * `src/endpoints/discovery.js`.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/annotations:effects`
 *
 * List all distinct annotation effect types (`effects.detail`).
 *
 * Takes no query parameters, but still accepts (and ignores) a `params`
 * argument, so every function in the package has the same shape.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of effect strings (`string[]`). Throws on a non-2xx
 * response.
 */
export function effects(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/annotations:effects", {});
}

/**
 * `GET /v1/annotations:byMutationsAndCollectionDate`
 *
 * Proportion of annotated consensus-mutation amino acids carrying an
 * annotation effect, binned by collection date.
 *
 * `params`:
 * - `effectDetail` — annotation effect to match, compared against
 *   `effects.detail`. Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an array of `{ date, n, n_total, proportion }` rows, where `n`
 * is the count carrying the effect out of `n_total` annotated amino acids and
 * `proportion` is `n / n_total`. Throws on a non-2xx response.
 */
export function byMutationsAndCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/annotations:byMutationsAndCollectionDate", {
    effect_detail: params.effectDetail,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    filter: params.filter,
  });
}

/**
 * `GET /v1/annotations:byVariantsAndCollectionDate`
 *
 * Proportion of annotated intra-host-variant amino acids carrying an
 * annotation effect, binned by collection date.
 *
 * `params`:
 * - `effectDetail` — annotation effect to match, compared against
 *   `effects.detail`. Required.
 * - `dateBin` — `"month"`, `"week"` or `"day"`. Defaults to `"month"` on the
 *   server.
 * - `days` — bin width in days when `dateBin` is `"day"`. Defaults to 1 on the
 *   server.
 * - `maxSpanDays` — exclude samples whose collection window (end - start)
 *   exceeds this many days. Defaults to 366 on the server.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of `{ date, n, n_total, proportion }` rows. Throws on a
 * non-2xx response.
 */
export function byVariantsAndCollectionDate(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/annotations:byVariantsAndCollectionDate", {
    effect_detail: params.effectDetail,
    date_bin: params.dateBin,
    days: params.days,
    max_span_days: params.maxSpanDays,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}

/**
 * `GET /v1/annotations:byMutationsAndAminoAcidPosition`
 *
 * Per-position sample counts of annotated consensus-mutation amino acids for
 * an annotation effect.
 *
 * `params`:
 * - `effectDetail` — annotation effect to match, compared against
 *   `effects.detail`. Required.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 * Resolves to an object keyed by GFF feature, each value an array of `{
 * position_aa, ref_aa, alt_aa, count }` rows. Throws on a non-2xx response.
 */
export function byMutationsAndAminoAcidPosition(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/annotations:byMutationsAndAminoAcidPosition", {
    effect_detail: params.effectDetail,
    filter: params.filter,
  });
}

/**
 * `GET /v1/annotations:byVariantsAndAminoAcidPosition`
 *
 * Per-position sample counts of annotated intra-host-variant amino acids for
 * an annotation effect.
 *
 * `params`:
 * - `effectDetail` — annotation effect to match, compared against
 *   `effects.detail`. Required.
 * - `filter` — query over all `samples` columns plus the joined
 *   `geo_locations` columns (raw names, e.g. admin1_name, country_name) and
 *   `lineages`/`lineage_systems` columns (lineage_name, lineage_system_name).
 *   `alleles`/`amino_acids` columns are NOT joined and cannot be filtered on.
 *   Optional.
 * - `minAltFreq` — lower bound in [0, 1] on the intra-host alternate-allele
 *   frequency: keeps only bins starting at or above it (see the frequency
 *   note in `src/endpoints/variants.js`). Defaults to 0 on the server.
 * - `maxAltFreq` — upper bound in [0, 1]: keeps only bins ending at or below
 *   it. Defaults to 1 on the server.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an object keyed by GFF feature, each value an array of `{
 * position_aa, ref_aa, alt_aa, count }` rows. Throws on a non-2xx response.
 */
export function byVariantsAndAminoAcidPosition(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/annotations:byVariantsAndAminoAcidPosition", {
    effect_detail: params.effectDetail,
    filter: params.filter,
    min_alt_freq: params.minAltFreq,
    max_alt_freq: params.maxAltFreq,
  });
}
