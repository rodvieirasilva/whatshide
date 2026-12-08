import { matchesAnyKeyword } from '../shared/matcher';
import { getActiveKeywords, getStoredWords, onWordsChanged } from '../shared/storage';
import { getChatSelector } from './selector';

const HIDE_STYLE_ID = 'whatshide-hide-style';
const HIDE_ATTR = 'data-whatshide-hidden';
const HIDE_STYLE_CSS = `[${HIDE_ATTR}="true"]{display:none !important;}`;

interface FilterController {
  refresh: () => void;
  stop: () => void;
}

function ensureHideStyle(doc: Document): void {
  if (doc.getElementById(HIDE_STYLE_ID)) {
    return;
  }
  const target = doc.head ?? doc.documentElement;
  if (!target) {
    return;
  }
  const style = doc.createElement('style');
  style.id = HIDE_STYLE_ID;
  style.textContent = HIDE_STYLE_CSS;
  target.append(style);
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
    const text = (el.textContent ?? '').trim();
    const isMarkedHidden = el.getAttribute(HIDE_ATTR) === 'true';

    if (text.length === 0) {
      // Preserve existing hidden state during transient empty DOM updates.
      if (isMarkedHidden) {
        hiddenCount += 1;
      }
      continue;
    }

    const shouldHide = matchesAnyKeyword(text, activeKeywords);

    if (shouldHide) {
      if (el.style.display !== 'none') {
        el.style.display = 'none';
      }
      if (!isMarkedHidden) {
        el.setAttribute(HIDE_ATTR, 'true');
      }
      if (el.getAttribute('aria-hidden') !== 'true') {
        el.setAttribute('aria-hidden', 'true');
      }
      hiddenCount += 1;
    } else if (isMarkedHidden) {
      el.style.removeProperty('display');
      el.removeAttribute(HIDE_ATTR);
      el.removeAttribute('aria-hidden');
    }
  }

  const docEl = (root as Partial<Document>).documentElement;
  if (docEl) {
    const nextHidden = String(hiddenCount);
    const nextKeywords = String(activeKeywords.length);
    if (docEl.getAttribute('data-whatshide-hidden-count') !== nextHidden) {
      docEl.setAttribute('data-whatshide-hidden-count', nextHidden);
    }
    if (docEl.getAttribute('data-whatshide-active-keywords') !== nextKeywords) {
      docEl.setAttribute('data-whatshide-active-keywords', nextKeywords);
    }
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
  let isApplying = false;

  const observer = new MutationObserver(() => {
    if (!isApplying) {
      scheduleRefresh();
    }
  });

  const refresh = (): void => {
    scheduled = false;
    isApplying = true;
    try {
      ensureHideStyle(doc);
      applyChatFilter(doc, selector, activeKeywords);
    } finally {
      observer.takeRecords();
      isApplying = false;
    }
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

  const observeTarget = doc.body ?? doc.documentElement;
  if (observeTarget) {
    observer.observe(observeTarget, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['style', HIDE_ATTR],
    });
  }

  refresh();

  return {
    refresh,
    stop: () => {
      observer.disconnect();
      unsubscribeStorage();
      doc.getElementById(HIDE_STYLE_ID)?.remove();
    },
  };
}
