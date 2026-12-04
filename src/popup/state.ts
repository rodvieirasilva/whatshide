import type { WordItem } from '../shared/types';

type AddWordResult = { ok: true; words: WordItem[] } | { ok: false; reason: 'short' | 'duplicate' };

export function addWordToList(words: readonly WordItem[], rawInput: string): AddWordResult {
  const value = rawInput.trim();
  if (value.length < 2) {
    return { ok: false, reason: 'short' };
  }

  const lower = value.toLowerCase();
  if (words.some((word) => word.value.toLowerCase() === lower)) {
    return { ok: false, reason: 'duplicate' };
  }

  return {
    ok: true,
    words: [...words, { value, active: true }],
  };
}

export function toggleWordAt(words: readonly WordItem[], index: number): WordItem[] {
  return words.map((word, i) => (i === index ? { ...word, active: !word.active } : word));
}

export function removeWordAt(words: readonly WordItem[], index: number): WordItem[] {
  return words.filter((_, i) => i !== index);
}

export function clearInactiveWords(words: readonly WordItem[]): WordItem[] {
  return words.filter((word) => word.active);
}

export function countActiveWords(words: readonly WordItem[]): number {
  return words.reduce((count, word) => count + (word.active ? 1 : 0), 0);
}
