import { config } from "../config.js";
import { request } from "../http.js";

/**
 * Discovery endpoints, plus the reference for the API's `filter` mini-language.
 *
 * ## Filter mini-language
 *
 * Every `filter` param in this package takes a string in the API's own query
 * language. `request` percent-encodes it, so pass the operators literally.
 *
 * - Combine terms with `^` (AND) and `|` (OR).
 * - Negate a single term with a prefixed `!`. `!` is unary, so AND-NOT is
 *   written `a ^ !b`, never `a ! b`.
 * - Group with `()`.
 * - Compare with `=` `!=` `>` `<` `>=` `<=`. The ordered operators require a
 *   number or a `YYYY-MM-DD` date.
 * - Values are bare/unquoted, strings included: `host = Homo sapiens`.
 * - The words `and`/`or`/`not` are not operators and cause a 400.
 * - There is no `IN` operator and no null test; spell out the alternatives
 *   with `|` instead.
 * - On `lineage_name` only, a trailing `*` matches the lineage and all of its
 *   descendants within each lineage system: `lineage_name = XFG*` includes
 *   them, `lineage_name != XFG*` excludes them. Matching rows keep their own
 *   lineage name. Only `=`/`!=` take a wildcard, and using it on any other
 *   column is a 400. It works wherever that endpoint's filter accepts
 *   `lineage_name`.
 *
 * Example: `bases > 1000 ^ host = Homo sapiens`.
 *
 * Which column names a given `filter` accepts varies per endpoint and is
 * documented on each function. Use `distinctValues` to enumerate the values a
 * column actually holds.
 *
 * Every function throws on failure rather than returning an error value. A
 * non-2xx response throws an `Error` carrying `status`, `body` and `url`; a
 * connection or JSON-parse failure propagates the platform's own error.
 */

/**
 * `GET /v1/distinctValues`
 *
 * List or fuzzy-search the distinct, non-null values present for a filterable
 * column, to help build `filter` queries.
 *
 * `params`:
 * - `field` — column to enumerate. One of `"host"`, `"organism"`,
 *   `"serotype"`, `"platform"`, `"instrument"`, `"assay_type"`,
 *   `"library_selection"`, `"library_source"`, `"library_layout"`,
 *   `"isolation_source"`, `"center_name"`, `"bio_project"`, `"country_name"`,
 *   `"admin1_name"`, `"admin2_name"`, `"admin3_name"`, `"region"`,
 *   `"gff_feature"`, `"lineage_system_name"`. Required.
 * - `search` — fuzzy search over the values (max 100 chars), returning
 *   plausible matches best-first instead of the whole ascending-sorted list.
 *   Case-insensitive and typo-tolerant, so `"califrnia"` finds California. It
 *   matches spelling, not meaning: searching `host` for `"cattle"` finds
 *   nothing, because the value is `"Bos taurus"`. Optional.
 * - `filter` — narrows which rows contribute values, e.g. `field:
 *   "admin1_name"` with `filter: "country_name = USA"` lists only US states.
 *   Over all `samples` columns plus the joined `geo_locations` columns (raw
 *   names, e.g. country_name, admin1_name). Only supported for the
 *   sample-metadata and geography fields; `region`, `gff_feature` and
 *   `lineage_system_name` live outside that join and return 400 if a filter is
 *   given. Optional.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 *
 * Resolves to an array of value strings (`string[]`). Throws on a non-2xx
 * response.
 */
export function distinctValues(baseUrl = config.baseAPIUrl, params = {}) {
  return request(baseUrl, "/v1/distinctValues", {
    field: params.field,
    search: params.search,
    filter: params.filter,
  });
}
