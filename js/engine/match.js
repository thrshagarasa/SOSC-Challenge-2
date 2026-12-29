/**
 * Pattern matching and ranking against the error knowledge base.
 * Pure functions only — no DOM, no network.
 */

/** Minimum score when the language is unknown: generic "TypeError:" rules (25) must not match alone. */
export const DEFAULT_MIN_SCORE = 60;

/**
 * Score one knowledge-base entry against normalised error text.
 *
 * An entry's score is the highest weight among its matching patterns.
 * Excluded entries score zero, which stops Python rules from claiming
 * JavaScript-shaped messages (and the other way round).
 *
 * @param {object} entry
 * @param {string} normalizedError
 * @returns {{ score: number, matchedCount: number, excluded: boolean }}
 */
export function scoreEntry(entry, normalizedError) {
  if (!entry || !normalizedError) {
    return { score: 0, matchedCount: 0, excluded: false };
  }

  const excluded = Array.isArray(entry.exclude) && entry.exclude.some((pattern) => pattern.test(normalizedError));
  if (excluded) {
    return { score: 0, matchedCount: 0, excluded: true };
  }

  let score = 0;
  let matchedCount = 0;

  for (const rule of entry.patterns ?? []) {
    if (rule.pattern.test(normalizedError)) {
      matchedCount += 1;
      if (rule.weight > score) score = rule.weight;
    }
  }

  return { score, matchedCount, excluded: false };
}

/**
 * Find and rank all matching entries.
 *
 * @param {string} normalizedError
 * @param {object[]} entries
 * @param {{ language?: string | null, minScore?: number }} [options]
 * @returns {{ entry: object, score: number, matchedCount: number, index: number }[]}
 */
export function findMatches(normalizedError, entries = [], { language = null, minScore = 1 } = {}) {
  const results = [];

  entries.forEach((entry, index) => {
    if (language && entry.language !== language) return;

    const { score, matchedCount } = scoreEntry(entry, normalizedError);
    if (score >= minScore) {
      results.push({ entry, score, matchedCount, index });
    }
  });

  results.sort((a, b) => b.score - a.score || b.matchedCount - a.matchedCount || a.index - b.index);
  return results;
}
