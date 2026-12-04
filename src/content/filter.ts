import { matchesAnyKeyword } from '../shared/matcher';
import { getActiveKeywords, getStoredWords, onWordsChanged } from '../shared/storage';
import { getChatSelector } from './selector';

interface FilterController {
  refresh: () => void;
  stop: () => void;
}

export function applyChatFilter(
  root: ParentNode,
  selector: string,
  activeKeywords: readonly string[],
): number {
  let hiddenCount = 0;

  let nodes: NodeListOf<HTMLElement>;
  try {
    nodes = root.querySelectorAll<HTMLElement>(selector);
  } catch {
    return 0;
  }

  for (const el of nodes) {
    const text = el.textContent ?? '';
    const shouldHide = text.length > 0 && matchesAnyKeyword(text, activeKeywords);

    if (shouldHide) {
      el.style.display = 'none';
      el.setAttribute('data-whatshide-hidden', 'true');
      el.setAttribute('aria-hidden', 'true');
      hiddenCount += 1;
    } else if (el.getAttribute('data-whatshide-hidden') === 'true') {
      el.style.removeProperty('display');
      el.removeAttribute('data-whatshide-hidden');
      el.removeAttribute('aria-hidden');
    }
  }

  const docEl = (root as Partial<Document>).documentElement;
  if (docEl) {
    docEl.setAttribute('data-whatshide-hidden-count', String(hiddenCount));
    docEl.setAttribute('data-whatshide-active-keywords', String(activeKeywords.length));
  }

  return hiddenCount;
}

export async function startContentFilter(
  doc: Document = document,
  fetchImpl: typeof fetch = fetch,
): Promise<FilterController> {
  const selector = await getChatSelector(fetchImpl);
  let activeKeywords = getActiveKeywords(await getStoredWords());
  let scheduled = false;

  const refresh = (): void => {
    scheduled = false;
    applyChatFilter(doc, selector, activeKeywords);
  };

  const scheduleRefresh = (): void => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    queueMicrotask(refresh);
  };

  const unsubscribeStorage = onWordsChanged((words) => {
    activeKeywords = getActiveKeywords(words);
    refresh();
  });

  const observer = new MutationObserver(() => {
    scheduleRefresh();
  });

  if (doc.body) {
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  refresh();

  return {
    refresh,
    stop: () => {
      observer.disconnect();
      unsubscribeStorage();
    },
  };
}
