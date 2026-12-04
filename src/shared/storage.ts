import type { StorageSchema, WordItem } from './types';

function isValidWordItem(value: unknown): value is WordItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as WordItem).value === 'string' &&
    typeof (value as WordItem).active === 'boolean'
  );
}

export function extractValidWords(raw: unknown): WordItem[] | null {
  if (!Array.isArray(raw)) {
    return null;
  }
  return raw.filter(isValidWordItem);
}

export function getActiveKeywords(words: readonly WordItem[]): string[] {
  return words.filter((word) => word.active).map((word) => word.value);
}

export async function getStoredWords(fallback: WordItem[] = []): Promise<WordItem[]> {
  const result = (await chrome.storage.sync.get('words')) as StorageSchema;
  const parsed = extractValidWords(result.words);
  return parsed ?? fallback;
}

export async function saveStoredWords(words: readonly WordItem[]): Promise<void> {
  await chrome.storage.sync.set({ words: [...words] });
}

export async function getStoredPassword(): Promise<string> {
  const result = (await chrome.storage.sync.get('password')) as StorageSchema;
  return typeof result.password === 'string' ? result.password : '';
}

export async function saveStoredPassword(password: string): Promise<void> {
  await chrome.storage.sync.set({ password });
}

export function onWordsChanged(callback: (words: WordItem[]) => void): () => void {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ): void => {
    if (areaName !== 'sync' || !changes.words) {
      return;
    }
    const parsed = extractValidWords(changes.words.newValue);
    callback(parsed ?? []);
  };

  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
