export function estimateJsonBytes(value) {
  return Buffer.byteLength(JSON.stringify(value), 'utf8')
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

export function summarizeDatabaseUsage({
  legacyQueryCount,
  legacyRows,
  optimizedQueryCount,
  optimizedRows,
}) {
  const legacyBytes = estimateJsonBytes(legacyRows)
  const optimizedBytes = estimateJsonBytes(optimizedRows)
  const savedBytes = Math.max(0, legacyBytes - optimizedBytes)

  return {
    legacyQueryCount,
    legacyBytes,
    optimizedQueryCount,
    optimizedBytes,
    savedBytes,
    reductionPercent: legacyBytes === 0 ? 0 : Math.round((savedBytes / legacyBytes) * 10000) / 100,
  }
}

export function renderDatabaseUsageSummary(summary) {
  return [
    'Database usage estimate for one study-app load',
    `Legacy database reads: ${summary.legacyQueryCount} queries, ${formatBytes(summary.legacyBytes)}`,
    `Optimized database reads: ${summary.optimizedQueryCount} queries, ${formatBytes(summary.optimizedBytes)}`,
    `Estimated Supabase egress avoided per load: ${formatBytes(summary.savedBytes)} (${summary.reductionPercent}%)`,
  ].join('\n')
}
