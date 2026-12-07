// Number of domains of a domain bundle (see domain_generator.BundleModel), i.e., one for each combination of its
// sizes and ranges, repeat times each. The missing ranges and repeat have their defaults (a single range, 1).
export const bundleSize = (bundle) => ["sizes", "opposition_ranges", "balance_ranges", "utility_ranges"]
    .reduce((size, key) => size * (bundle[key]?.length ?? 1), bundle.repeat ?? 1);
