import { config } from "./config.js";
import {
  countByCollectionDateAndLineage,
  gffFeature,
  frequencyScore,
} from "./endpoints/mutations.js";
import { forMutationsAggregateBySampleAndCollectionDate } from "./endpoints/phenotype_metric_values.js";
import { list as listPhenotypeMetrics } from "./endpoints/phenotype_metrics.js";
import {
  countByCollectionDate,
  mutationProfile,
} from "./endpoints/lineages.js";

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
      gffFeature: () => gffFeature(baseUrl),
      frequencyScore: (params) => frequencyScore(baseUrl, params),
    };
    this.phenotypeMetricValues = {
      forMutationsAggregateBySampleAndCollectionDate: (params) =>
        forMutationsAggregateBySampleAndCollectionDate(baseUrl, params),
    };
    this.phenotypeMetrics = {
      list: () => listPhenotypeMetrics(baseUrl),
    };
    this.lineages = {
      countByCollectionDate: (params) => countByCollectionDate(baseUrl, params),
      mutationProfile: (params) => mutationProfile(baseUrl, params),
    };
  }
}
