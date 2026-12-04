/**
 * Normalize text by decomposing accents/diacritics, lowercasing,
 * and replacing non-alphanumeric characters with single spaces.
 */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Check whether normalized text matches any keyword.
 * Each keyword can have multiple space-separated tokens; all tokens in a keyword must appear.
 */
export function matchesAnyKeyword(text: string, keywords: readonly string[]): boolean {
  const normalizedText = normalizeText(text);
  if (!normalizedText || keywords.length === 0) {
    return false;
  }

  for (const keyword of keywords) {
    const tokens = normalizeText(keyword).split(' ').filter(Boolean);
    if (tokens.length === 0) {
      continue;
    }
    if (tokens.every((token) => normalizedText.includes(token))) {
      return true;
    }
  }

  return false;
}
