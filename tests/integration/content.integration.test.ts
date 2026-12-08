import { beforeEach, describe, expect, it, vi } from 'vitest';
import { applyChatFilter, startContentFilter } from '../../src/content/filter';
import { resetSelectorCache } from '../../src/content/selector';
import { saveStoredWords } from '../../src/shared/storage';
import { installChromeMock } from '../helpers/chrome-mock';

describe('content filter integration', () => {
  beforeEach(() => {
    resetSelectorCache();
    document.body.innerHTML = `
      <div id="pane-side">
        <div class="chat-row">Família Reunida</div>
        <div class="chat-row">Trabalho Diário</div>
      </div>
    `;
  });

  it('hides matching chats, updates on storage change, and observes DOM mutations', async () => {
    installChromeMock({
      words: [{ value: 'familia', active: true }],
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ whatsapp_all_chat_selector: '.chat-row' }),
    });

    const controller = await startContentFilter(document, fetchMock as unknown as typeof fetch);

    const rows = document.querySelectorAll<HTMLElement>('.chat-row');
    expect(rows[0]?.style.display).toBe('none');
    expect(rows[0]?.getAttribute('data-whatshide-hidden')).toBe('true');
    expect(rows[1]?.style.display).toBe('');
    expect(document.documentElement.getAttribute('data-whatshide-hidden-count')).toBe('1');

    // Dynamically appended chat is hidden by MutationObserver
    const newRow = document.createElement('div');
    newRow.className = 'chat-row';
    newRow.textContent = 'Grupo da Familia Nova';
    document.getElementById('pane-side')?.append(newRow);

    await new Promise((r) => setTimeout(r, 10));
    expect(newRow.style.display).toBe('none');
    expect(document.documentElement.getAttribute('data-whatshide-hidden-count')).toBe('2');

    // Disabling keyword via chrome.storage.sync immediately unhides chats
    await saveStoredWords([{ value: 'familia', active: false }]);
    expect(rows[0]?.style.display).toBe('');
    expect(rows[0]?.getAttribute('data-whatshide-hidden')).toBeNull();
    expect(document.documentElement.getAttribute('data-whatshide-hidden-count')).toBe('0');

    controller.stop();
  });

  it('handles invalid CSS selectors gracefully without throwing', () => {
    expect(applyChatFilter(document, '[[[invalid', ['familia'])).toBe(0);
  });

  it('prevents flicker when host page overwrites inline style or clears text transiently', async () => {
    installChromeMock({
      words: [{ value: 'familia', active: true }],
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ whatsapp_all_chat_selector: '.chat-row' }),
    });

    const controller = await startContentFilter(document, fetchMock as unknown as typeof fetch);
    const hiddenRow = document.querySelectorAll<HTMLElement>('.chat-row')[0];
    expect(hiddenRow).toBeDefined();
    if (!hiddenRow) {
      throw new Error('Expected chat row');
    }

    // 1. Host page (React virtualizer) overwrites inline style, wiping out display: none
    hiddenRow.setAttribute('style', 'height: 72px; transform: translateY(72px);');

    // Immediately (even before MutationObserver microtask runs), CSS rule keeps it hidden (zero flicker)
    expect(getComputedStyle(hiddenRow).display).toBe('none');
    expect(hiddenRow.getAttribute('data-whatshide-hidden')).toBe('true');

    // After MutationObserver runs, inline display: none is also restored
    await vi.waitFor(() => {
      expect(hiddenRow.style.display).toBe('none');
    });
    expect(getComputedStyle(hiddenRow).display).toBe('none');

    // 2. Host page transiently clears textContent during re-render -> stays hidden
    hiddenRow.textContent = '   ';
    await new Promise((r) => setTimeout(r, 20));
    expect(hiddenRow.getAttribute('data-whatshide-hidden')).toBe('true');
    expect(getComputedStyle(hiddenRow).display).toBe('none');
    expect(document.documentElement.getAttribute('data-whatshide-hidden-count')).toBe('1');

    // 3. Virtualizer recycles the row for a non-matching chat -> unhides cleanly
    hiddenRow.textContent = 'Outro Grupo';
    await vi.waitFor(() => {
      expect(hiddenRow.getAttribute('data-whatshide-hidden')).toBeNull();
    });
    expect(hiddenRow.style.display).toBe('');
    expect(document.documentElement.getAttribute('data-whatshide-hidden-count')).toBe('0');

    controller.stop();
  });
});
