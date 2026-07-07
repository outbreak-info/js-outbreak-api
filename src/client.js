import { config } from "./config.js";
import { countByCollectionDateAndLineage } from "./endpoints/mutations.js";

/**
 * Client for the Muninn / outbreak.info HTTP API.
 *
 * Endpoints are grouped into namespaces that mirror the API's tags, e.g.
 * `client.mutations.countByCollectionDateAndLineage(...)`.
 *
 * `baseUrl` defaults to `config.baseAPIUrl` when omitted.
 */
export class OutbreakInfoAPI {
  constructor(baseUrl = config.baseAPIUrl) {
    this.baseUrl = baseUrl;
    this.mutations = {
      countByCollectionDateAndLineage: (params) =>
        countByCollectionDateAndLineage(baseUrl, params),
    };
  }
}
