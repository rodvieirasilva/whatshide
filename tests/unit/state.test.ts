import { describe, expect, it } from 'vitest';
import {
  addWordToList,
  clearInactiveWords,
  countActiveWords,
  removeWordAt,
  toggleWordAt,
} from '../../src/popup/state';

describe('popup state', () => {
  it('rejects short and duplicate words and adds valid words', () => {
    const initial = [{ value: 'family', active: true }];
    expect(addWordToList(initial, ' a ')).toEqual({ ok: false, reason: 'short' });
    expect(addWordToList(initial, 'FAMILY')).toEqual({ ok: false, reason: 'duplicate' });
    expect(addWordToList(initial, '  Work  ')).toEqual({
      ok: true,
      words: [
        { value: 'family', active: true },
        { value: 'Work', active: true },
      ],
    });
  });

  it('toggles, removes, clears inactive, and counts active words', () => {
    const words = [
      { value: 'family', active: true },
      { value: 'work', active: true },
    ];
    const toggled = toggleWordAt(words, 0);
    expect(toggled[0]?.active).toBe(false);
    expect(countActiveWords(toggled)).toBe(1);
    expect(clearInactiveWords(toggled)).toEqual([{ value: 'work', active: true }]);
    expect(removeWordAt(words, 1)).toEqual([{ value: 'family', active: true }]);
  });
});
