const SELECTOR_API_URL = 'https://api.jsonsilo.com/public/16e3e062-84a0-4a49-8c1d-ba42b07da8c0';
export const FALLBACK_CHAT_SELECTOR = '.lhggkp7q';

interface RemoteSelectorConfig {
  whatsapp_all_chat_selector?: unknown;
}

let cachedSelector: string | null = null;

export function resetSelectorCache(): void {
  cachedSelector = null;
}

export async function getChatSelector(
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 5000,
): Promise<string> {
  if (cachedSelector) {
    return cachedSelector;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(SELECTOR_API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (response.ok) {
      const data = (await response.json()) as RemoteSelectorConfig;
      if (
        typeof data.whatsapp_all_chat_selector === 'string' &&
        data.whatsapp_all_chat_selector.trim().length > 0
      ) {
        cachedSelector = data.whatsapp_all_chat_selector.trim();
        return cachedSelector;
      }
    }
  } catch {
    // Fallback silently when offline or remote config is unreachable.
  } finally {
    clearTimeout(timer);
  }

  cachedSelector = FALLBACK_CHAT_SELECTOR;
  return cachedSelector;
}
