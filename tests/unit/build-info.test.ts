import { describe, expect, it } from 'vitest';
import { formatBuildLabel, getBuildInfo } from '../../src/shared/build-info';

describe('build-info', () => {
  it('builds commit URL and formatted version label', () => {
    const info = getBuildInfo();
    expect(info.version).toBe('3.0.0');
    expect(info.commitShort).toBe('abc1234');
    expect(info.commitUrl).toBe(
      'https://github.com/rodvieirasilva/whatshide/commit/abc1234567890abcdef1234567890abcdef12345',
    );
    expect(info.releaseUrl).toBe('https://github.com/rodvieirasilva/whatshide/releases/tag/v3.0.0');
    expect(formatBuildLabel(info)).toBe('v3.0.0 · abc1234 · 2026-12-04 17:40:00 UTC');
  });
});
