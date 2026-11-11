import { config } from "./config.js";
import * as annotations from "./endpoints/annotations.js";
import * as discovery from "./endpoints/discovery.js";
import * as lineages from "./endpoints/lineages.js";
import * as mutations from "./endpoints/mutations.js";
import * as phenotypeMetricValues from "./endpoints/phenotype_metric_values.js";
import * as phenotypeMetrics from "./endpoints/phenotype_metrics.js";
import * as samples from "./endpoints/samples.js";
import * as variants from "./endpoints/variants.js";
import * as wastewater from "./endpoints/wastewater.js";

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

    this.discovery = {
      distinctValues: (params) => discovery.distinctValues(baseUrl, params),
    };

    this.samples = {
      get: (params) => samples.get(baseUrl, params),
      list: (params) => samples.list(baseUrl, params),
      collectionReleaseLag: (params) =>
        samples.collectionReleaseLag(baseUrl, params),
      byMutation: (params) => samples.byMutation(baseUrl, params),
      byVariant: (params) => samples.byVariant(baseUrl, params),
      count: (params) => samples.count(baseUrl, params),
    };

    this.variants = {
      list: (params) => variants.list(baseUrl, params),
      bySample: (params) => variants.bySample(baseUrl, params),
      count: (params) => variants.count(baseUrl, params),
      freqByCollectionDate: (params) =>
        variants.freqByCollectionDate(baseUrl, params),
      sampleFrequency: (params) => variants.sampleFrequency(baseUrl, params),
      countByPhenotypeScore: (params) =>
        variants.countByPhenotypeScore(baseUrl, params),
      mutationLag: (params) => variants.mutationLag(baseUrl, params),
    };

    this.mutations = {
      list: (params) => mutations.list(baseUrl, params),
      bySample: (params) => mutations.bySample(baseUrl, params),
      sampleCount: (params) => mutations.sampleCount(baseUrl, params),
      gffFeatures: (params) => mutations.gffFeatures(baseUrl, params),
      count: (params) => mutations.count(baseUrl, params),
      variantLag: (params) => mutations.variantLag(baseUrl, params),
      countByPhenotypeScore: (params) =>
        mutations.countByPhenotypeScore(baseUrl, params),
      countByCollectionDateAndLineage: (params) =>
        mutations.countByCollectionDateAndLineage(baseUrl, params),
    };

    this.lineages = {
      list: (params) => lineages.list(baseUrl, params),
      abundance: (params) => lineages.abundance(baseUrl, params),
      countByCollectionDate: (params) =>
        lineages.countByCollectionDate(baseUrl, params),
      mutationIncidence: (params) =>
        lineages.mutationIncidence(baseUrl, params),
      mutationProfile: (params) => lineages.mutationProfile(baseUrl, params),
      relationships: (params) => lineages.relationships(baseUrl, params),
    };

    this.phenotypeMetrics = {
      list: (params) => phenotypeMetrics.list(baseUrl, params),
      gffFeature: (params) => phenotypeMetrics.gffFeature(baseUrl, params),
    };

    this.phenotypeMetricValues = {
      countMutationsByCollectionDate: (params) =>
        phenotypeMetricValues.countMutationsByCollectionDate(baseUrl, params),
      countVariantsByCollectionDate: (params) =>
        phenotypeMetricValues.countVariantsByCollectionDate(baseUrl, params),
      forMutationsAggregateBySampleAndCollectionDate: (params) =>
        phenotypeMetricValues.forMutationsAggregateBySampleAndCollectionDate(baseUrl, params),
      forVariantsAggregateBySampleAndCollectionDate: (params) =>
        phenotypeMetricValues.forVariantsAggregateBySampleAndCollectionDate(baseUrl, params),
      byMutationsQuantile: (params) =>
        phenotypeMetricValues.byMutationsQuantile(baseUrl, params),
      byVariantsQuantile: (params) =>
        phenotypeMetricValues.byVariantsQuantile(baseUrl, params),
      minAndMaxValues: (params) =>
        phenotypeMetricValues.minAndMaxValues(baseUrl, params),
    };

    this.annotations = {
      effects: (params) => annotations.effects(baseUrl, params),
      byMutationsAndCollectionDate: (params) =>
        annotations.byMutationsAndCollectionDate(baseUrl, params),
      byVariantsAndCollectionDate: (params) =>
        annotations.byVariantsAndCollectionDate(baseUrl, params),
      byMutationsAndAminoAcidPosition: (params) =>
        annotations.byMutationsAndAminoAcidPosition(baseUrl, params),
      byVariantsAndAminoAcidPosition: (params) =>
        annotations.byVariantsAndAminoAcidPosition(baseUrl, params),
    };

    // The Wastewater tag splits into two path groups, so it gets two
    // sub-namespaces rather than one flat one.
    this.wastewater = {
      lineages: {
        abundancesBySample: (params) =>
          wastewater.lineagesAbundancesBySample(baseUrl, params),
        averageAbundancesByLocation: (params) =>
          wastewater.lineagesAverageAbundancesByLocation(baseUrl, params),
        count: (params) => wastewater.lineagesCount(baseUrl, params),
      },
      samples: {
        count: (params) => wastewater.samplesCount(baseUrl, params),
        latest: (params) => wastewater.samplesLatest(baseUrl, params),
      },
    };
  }
}
