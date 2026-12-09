import { formatBuildLabel, getBuildInfo } from '../shared/build-info';
import { localizeDocument, t } from '../shared/i18n';
import {
  getStoredPassword,
  getStoredWords,
  saveStoredPassword,
  saveStoredWords,
} from '../shared/storage';
import { setTestId } from '../shared/testid';
import type { PopupTab, WordItem } from '../shared/types';
import { createIcon, hydrateIcons } from './icons';
import {
  addWordToList,
  clearInactiveWords,
  countActiveWords,
  removeWordAt,
  toggleWordAt,
} from './state';

function byId<T extends HTMLElement>(doc: Document, id: string): T {
  const el = doc.getElementById(id);
  if (!el) {
    throw new Error(`Missing required popup element: #${id}`);
  }
  return el as T;
}

function wirePasswordVisibilityToggle(input: HTMLInputElement, button: HTMLButtonElement): void {
  button.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    button.replaceChildren(createIcon(isPassword ? 'eyeOff' : 'eye'));
  });
}

export async function initPopup(doc: Document = document): Promise<void> {
  localizeDocument(doc);
  hydrateIcons(doc);

  const buildInfo = getBuildInfo();
  const versionLink = byId<HTMLAnchorElement>(doc, 'version-link');
  versionLink.href = buildInfo.releaseUrl;
  versionLink.textContent = formatBuildLabel(buildInfo);

  const aboutRepoLink = byId<HTMLAnchorElement>(doc, 'about-repo-link');
  aboutRepoLink.href = buildInfo.repoUrl;

  const badge = byId<HTMLSpanElement>(doc, 'active-count-badge');
  const tabsNav = byId<HTMLElement>(doc, 'popup-tabs');
  const loginView = byId<HTMLElement>(doc, 'login-view');
  const loginForm = byId<HTMLFormElement>(doc, 'login-form');
  const loginInput = byId<HTMLInputElement>(doc, 'login-password-input');
  const loginToggle = byId<HTMLButtonElement>(doc, 'login-toggle-visibility');
  const loginError = byId<HTMLElement>(doc, 'login-error');

  const panels: Record<PopupTab, HTMLElement> = {
    keywords: byId<HTMLElement>(doc, 'panel-keywords'),
    security: byId<HTMLElement>(doc, 'panel-security'),
    about: byId<HTMLElement>(doc, 'panel-about'),
  };

  const tabButtons = Array.from(tabsNav.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  const wordList = byId<HTMLUListElement>(doc, 'word-list');
  const emptyState = byId<HTMLElement>(doc, 'empty-state');
  const addWordForm = byId<HTMLFormElement>(doc, 'add-word-form');
  const wordInput = byId<HTMLInputElement>(doc, 'word-input');
  const wordError = byId<HTMLElement>(doc, 'word-error');
  const clearInactiveBtn = byId<HTMLButtonElement>(doc, 'clear-inactive-btn');
  const clearAllBtn = byId<HTMLButtonElement>(doc, 'clear-all-btn');

  const securityForm = byId<HTMLFormElement>(doc, 'security-form');
  const securityInput = byId<HTMLInputElement>(doc, 'security-password-input');
  const securityToggle = byId<HTMLButtonElement>(doc, 'security-toggle-visibility');
  const removePasswordBtn = byId<HTMLButtonElement>(doc, 'remove-password-btn');
  const securityStatus = byId<HTMLElement>(doc, 'security-status');

  wirePasswordVisibilityToggle(loginInput, loginToggle);
  wirePasswordVisibilityToggle(securityInput, securityToggle);

  let activeTab: PopupTab = 'keywords';
  let storedPassword = await getStoredPassword();
  let isLocked = storedPassword.length > 0;
  let words: WordItem[] = await getStoredWords([
    { value: t('wordExample', 'family'), active: true },
  ]);

  const showWordError = (message: string | null): void => {
    if (message) {
      wordError.textContent = message;
      wordError.hidden = false;
    } else {
      wordError.textContent = '';
      wordError.hidden = true;
    }
  };

  const showSecurityStatus = (message: string | null): void => {
    if (message) {
      securityStatus.textContent = message;
      securityStatus.hidden = false;
    } else {
      securityStatus.textContent = '';
      securityStatus.hidden = true;
    }
  };

  const renderTabs = (): void => {
    tabsNav.hidden = isLocked;
    loginView.hidden = !isLocked;

    for (const tabBtn of tabButtons) {
      const tab = tabBtn.dataset.tab as PopupTab;
      const selected = !isLocked && tab === activeTab;
      tabBtn.setAttribute('aria-selected', String(selected));
      tabBtn.tabIndex = selected ? 0 : -1;
    }

    for (const [tabName, panel] of Object.entries(panels) as [PopupTab, HTMLElement][]) {
      panel.hidden = isLocked || tabName !== activeTab;
    }

    removePasswordBtn.hidden = storedPassword.length === 0;

    if (isLocked) {
      loginInput.focus();
    } else if (activeTab === 'keywords') {
      wordInput.focus();
    } else if (activeTab === 'security') {
      securityInput.focus();
    }
  };

  const renderWords = (): void => {
    const activeCount = countActiveWords(words);
    badge.textContent = String(activeCount);
    wordList.replaceChildren();
    emptyState.hidden = words.length > 0;
    clearInactiveBtn.disabled = activeCount === words.length;
    clearAllBtn.disabled = words.length === 0;

    words.forEach((word, index) => {
      const item = doc.createElement('li');
      item.className = word.active ? 'wh-item' : 'wh-item wh-item--inactive';
      setTestId(item, `word-item-${index}`);

      const toggle = doc.createElement('button');
      toggle.type = 'button';
      toggle.className = 'wh-switch';
      toggle.setAttribute('role', 'switch');
      toggle.setAttribute('aria-checked', String(word.active));
      toggle.setAttribute('aria-label', word.value);
      setTestId(toggle, `word-toggle-${index}`);
      toggle.addEventListener('click', () => {
        words = toggleWordAt(words, index);
        renderWords();
        void saveStoredWords(words);
      });

      const label = doc.createElement('span');
      label.className = 'wh-item-label';
      label.textContent = word.value;
      setTestId(label, `word-label-${index}`);

      const delBtn = doc.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'wh-icon-btn';
      delBtn.setAttribute('aria-label', `${t('btnDeleteWord', 'Remove keyword')}: ${word.value}`);
      setTestId(delBtn, `word-delete-${index}`);
      delBtn.append(createIcon('trash'));
      delBtn.addEventListener('click', () => {
        words = removeWordAt(words, index);
        renderWords();
        void saveStoredWords(words);
      });

      item.append(toggle, label, delBtn);
      wordList.append(item);
    });
  };

  for (const tabBtn of tabButtons) {
    tabBtn.addEventListener('click', () => {
      activeTab = tabBtn.dataset.tab as PopupTab;
      showWordError(null);
      showSecurityStatus(null);
      renderTabs();
    });

    tabBtn.addEventListener('keydown', (event: KeyboardEvent) => {
      const currentIdx = tabButtons.indexOf(tabBtn);
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (currentIdx + delta + tabButtons.length) % tabButtons.length;
        const nextBtn = tabButtons[nextIdx];
        if (nextBtn) {
          activeTab = nextBtn.dataset.tab as PopupTab;
          renderTabs();
          nextBtn.focus();
        }
      }
    });
  }

  addWordForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = addWordToList(words, wordInput.value);
    if (!result.ok) {
      const errKey = result.reason === 'short' ? 'errShortWord' : 'errDuplicateWord';
      showWordError(t(errKey));
      return;
    }

    showWordError(null);
    words = result.words;
    wordInput.value = '';
    renderWords();
    void saveStoredWords(words);
  });

  clearInactiveBtn.addEventListener('click', () => {
    words = clearInactiveWords(words);
    renderWords();
    void saveStoredWords(words);
  });

  clearAllBtn.addEventListener('click', () => {
    words = [];
    renderWords();
    void saveStoredWords(words);
  });

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (loginInput.value === storedPassword) {
      isLocked = false;
      loginError.hidden = true;
      loginInput.value = '';
      renderTabs();
    } else {
      loginError.hidden = false;
      loginInput.select();
    }
  });

  securityForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const nextPassword = securityInput.value;
    storedPassword = nextPassword;
    await saveStoredPassword(nextPassword);
    securityInput.value = '';
    removePasswordBtn.hidden = storedPassword.length === 0;
    showSecurityStatus(
      storedPassword.length > 0
        ? t('passwordSaved', 'Password updated.')
        : t('passwordRemoved', 'Password protection removed.'),
    );
  });

  removePasswordBtn.addEventListener('click', async () => {
    storedPassword = '';
    await saveStoredPassword('');
    securityInput.value = '';
    removePasswordBtn.hidden = true;
    showSecurityStatus(t('passwordRemoved', 'Password protection removed.'));
  });

  renderWords();
  renderTabs();
}
