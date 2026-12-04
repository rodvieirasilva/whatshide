import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FALLBACK_CHAT_SELECTOR,
  getChatSelector,
  resetSelectorCache,
} from '../../src/content/selector';

describe('selector', () => {
  beforeEach(() => {
    resetSelectorCache();
  });

  it('fetches and caches the remote chat selector', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ whatsapp_all_chat_selector: ' [role="listitem"] ' }),
    });

    const first = await getChatSelector(fetchMock as unknown as typeof fetch);
    const second = await getChatSelector(fetchMock as unknown as typeof fetch);

    expect(first).toBe('[role="listitem"]');
    expect(second).toBe('[role="listitem"]');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('falls back to default selector on non-ok response or invalid payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    expect(await getChatSelector(fetchMock as unknown as typeof fetch)).toBe(
      FALLBACK_CHAT_SELECTOR,
    );
  });

  it('falls back to default selector on network error', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('offline'));
    expect(await getChatSelector(fetchMock as unknown as typeof fetch)).toBe(
      FALLBACK_CHAT_SELECTOR,
    );
  });
});
