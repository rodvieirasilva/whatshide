import { describe, expect, it } from 'vitest';
import { matchesAnyKeyword, normalizeText } from '../../src/shared/matcher';

describe('matcher', () => {
  it('normalizes diacritics, punctuation, and whitespace', () => {
    expect(normalizeText('Família — João & Cláudia (Ñ)!')).toBe('familia joao claudia n');
    expect(normalizeText('  ÁÉÍÓÚ  çÇ  ')).toBe('aeiou cc');
  });

  it('matches single and multi-word keywords regardless of accents or case', () => {
    expect(matchesAnyKeyword('Grupo da Família 2026', ['familia'])).toBe(true);
    expect(matchesAnyKeyword('Projeto Secreto Alpha', ['secreto alpha'])).toBe(true);
    expect(matchesAnyKeyword('Projeto Secreto Beta', ['secreto alpha'])).toBe(false);
  });

  it('returns false for empty text or empty/blank keywords', () => {
    expect(matchesAnyKeyword('', ['familia'])).toBe(false);
    expect(matchesAnyKeyword('hello world', [])).toBe(false);
    expect(matchesAnyKeyword('hello world', ['   ', '!!!'])).toBe(false);
  });
});
