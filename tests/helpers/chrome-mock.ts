type StorageListener = (
  changes: Record<string, chrome.storage.StorageChange>,
  areaName: string,
) => void;

interface ChromeMockHandle {
  store: Record<string, unknown>;
  triggerStorageChange: (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName?: string,
  ) => void;
}

export function installChromeMock(
  initialStore: Record<string, unknown> = {},
  messages: Record<string, string> = {},
): ChromeMockHandle {
  const store: Record<string, unknown> = { ...initialStore };
  const listeners = new Set<StorageListener>();

  const triggerStorageChange = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName = 'sync',
  ): void => {
    for (const listener of listeners) {
      listener(changes, areaName);
    }
  };

  const mockChrome = {
    storage: {
      sync: {
        get: async (key: string) => ({ [key]: store[key] }),
        set: async (items: Record<string, unknown>) => {
          const changes: Record<string, chrome.storage.StorageChange> = {};
          for (const [k, v] of Object.entries(items)) {
            changes[k] = { oldValue: store[k], newValue: v };
            store[k] = v;
          }
          triggerStorageChange(changes, 'sync');
        },
      },
      onChanged: {
        addListener: (fn: StorageListener) => {
          listeners.add(fn);
        },
        removeListener: (fn: StorageListener) => {
          listeners.delete(fn);
        },
      },
    },
    i18n: {
      getMessage: (key: string) => messages[key] ?? '',
    },
  };

  Object.defineProperty(globalThis, 'chrome', {
    value: mockChrome,
    writable: true,
    configurable: true,
  });

  return { store, triggerStorageChange };
}
