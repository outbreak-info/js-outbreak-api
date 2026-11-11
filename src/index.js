export { config } from "./config.js";
export { OutbreakInfoAPI } from "./client.js";

// Standalone endpoint functions. Endpoint modules name their exports relative
// to their own namespace (`samples.list`, `variants.list`, ...), so the flat
// exports below are aliased to stay unambiguous. The namespaced equivalents on
// `OutbreakInfoAPI` are usually nicer to read.

// Discovery
export { distinctValues } from "./endpoints/discovery.js";

// Samples
export {
  get as getSample,
  list as listSamples,
  collectionReleaseLag as samplesCollectionReleaseLag,
  byMutation as samplesByMutation,
  byVariant as samplesByVariant,
  count as countSamples,
} from "./endpoints/samples.js";

// Variants
export {
  list as listVariants,
  bySample as variantsBySample,
  count as countVariants,
  freqByCollectionDate as variantsFreqByCollectionDate,
  sampleFrequency as variantsSampleFrequency,
  countByPhenotypeScore as countVariantsByPhenotypeScore,
  mutationLag as variantsMutationLag,
} from "./endpoints/variants.js";

// Mutations
export {
  list as listMutations,
  bySample as mutationsBySample,
  sampleCount as mutationsSampleCount,
  gffFeatures as mutationsGffFeatures,
  count as countMutations,
  variantLag as mutationsVariantLag,
  countByPhenotypeScore as countMutationsByPhenotypeScore,
  countByCollectionDateAndLineage as countMutationsByCollectionDateAndLineage,
} from "./endpoints/mutations.js";

// Lineages
export {
  list as listLineages,
  abundance as lineagesAbundance,
  countByCollectionDate as countLineagesByCollectionDate,
  mutationIncidence as lineagesMutationIncidence,
  mutationProfile as lineagesMutationProfile,
  relationships as lineagesRelationships,
} from "./endpoints/lineages.js";

// Phenotype metrics
export {
  list as listPhenotypeMetrics,
  gffFeature as phenotypeMetricsGffFeature,
} from "./endpoints/phenotype_metrics.js";
export {
  countMutationsByCollectionDate as countPhenotypeScoredMutationsByCollectionDate,
  countVariantsByCollectionDate as countPhenotypeScoredVariantsByCollectionDate,
  forMutationsAggregateBySampleAndCollectionDate,
  forVariantsAggregateBySampleAndCollectionDate,
  byMutationsQuantile as phenotypeMetricValueByMutationsQuantile,
  byVariantsQuantile as phenotypeMetricValueByVariantsQuantile,
  minAndMaxValues as phenotypeMetricMinAndMaxValues,
} from "./endpoints/phenotype_metric_values.js";

// Annotations
export {
  effects as annotationEffects,
  byMutationsAndCollectionDate as annotationsByMutationsAndCollectionDate,
  byVariantsAndCollectionDate as annotationsByVariantsAndCollectionDate,
  byMutationsAndAminoAcidPosition as annotationsByMutationsAndAminoAcidPosition,
  byVariantsAndAminoAcidPosition as annotationsByVariantsAndAminoAcidPosition,
} from "./endpoints/annotations.js";

// Wastewater
export {
  lineagesAbundancesBySample as wastewaterLineageAbundancesBySample,
  lineagesAverageAbundancesByLocation as wastewaterLineageAverageAbundancesByLocation,
  lineagesCount as countWastewaterLineages,
  samplesCount as countWastewaterSamples,
  samplesLatest as latestWastewaterSamples,
} from "./endpoints/wastewater.js";
