import { $ } from '../utils/dom.js';

/**
 * Theme handling for light and dark modes.
 *
 * The initial theme is applied by a tiny inline script in index.html so the
 * page never flashes the wrong colors while loading. This module keeps the
 * toggle button in sync afterwards and persists the user's explicit choice.
 */

const STORAGE_KEY = 'eme-theme';
const root = document.documentElement;
const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');

/**
 * Read the saved theme preference, if the browser allows storage access.
 *
 * @returns {'light' | 'dark' | null}
 */
function readStoredTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/**
 * Save the user's explicit theme choice. Storage may be unavailable in
 * private browsing, so failures are ignored on purpose.
 *
 * @param {'light' | 'dark'} theme
 */
function storeTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* Ignore: the theme still applies for the current visit. */
  }
}

/**
 * Apply a theme to the page and update the toggle button label.
 *
 * @param {'light' | 'dark'} theme
 */
function applyTheme(theme) {
  root.dataset.theme = theme;

  const toggle = $('#theme-toggle');
  if (!toggle) return;

  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  toggle.setAttribute('aria-label', label);
  toggle.setAttribute('title', label);
}

/**
 * Initialise theme state and wire up the theme toggle button.
 */
export function initTheme() {
  const toggle = $('#theme-toggle');

  const initialTheme = readStoredTheme() ?? (darkModeQuery.matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  toggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    storeTheme(nextTheme);
  });

  // Follow operating-system changes only until the user picks a theme manually.
  darkModeQuery.addEventListener('change', (event) => {
    if (!readStoredTheme()) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
}
