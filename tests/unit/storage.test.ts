import { describe, expect, it, vi } from 'vitest';
import {
  extractValidWords,
  getActiveKeywords,
  getStoredPassword,
  getStoredWords,
  onWordsChanged,
  saveStoredPassword,
  saveStoredWords,
} from '../../src/shared/storage';
import { installChromeMock } from '../helpers/chrome-mock';

describe('storage', () => {
  it('validates and extracts word arrays safely', () => {
    expect(extractValidWords(null)).toBeNull();
    expect(
      extractValidWords([
        { value: 'work', active: true },
        { value: 123, active: true },
        null,
        { value: 'family', active: false },
      ]),
    ).toEqual([
      { value: 'work', active: true },
      { value: 'family', active: false },
    ]);
  });

  it('returns only active keywords', () => {
    expect(
      getActiveKeywords([
        { value: 'work', active: true },
        { value: 'family', active: false },
      ]),
    ).toEqual(['work']);
  });

  it('reads and writes words and passwords via chrome.storage.sync', async () => {
    installChromeMock();
    expect(await getStoredWords([{ value: 'default', active: true }])).toEqual([
      { value: 'default', active: true },
    ]);
    expect(await getStoredPassword()).toBe('');

    await saveStoredWords([{ value: 'secret', active: true }]);
    expect(await getStoredWords()).toEqual([{ value: 'secret', active: true }]);

    await saveStoredPassword('s3cr3t');
    expect(await getStoredPassword()).toBe('s3cr3t');
  });

  it('notifies subscribers on sync word changes and supports unsubscribe', async () => {
    const mock = installChromeMock();
    const spy = vi.fn();
    const unsubscribe = onWordsChanged(spy);

    mock.triggerStorageChange({ words: { newValue: [{ value: 'abc', active: true }] } }, 'local');
    expect(spy).not.toHaveBeenCalled();

    await saveStoredWords([{ value: 'abc', active: true }]);
    expect(spy).toHaveBeenCalledWith([{ value: 'abc', active: true }]);

    mock.triggerStorageChange({ words: { newValue: 'invalid' } }, 'sync');
    expect(spy).toHaveBeenLastCalledWith([]);

    unsubscribe();
    await saveStoredWords([]);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
