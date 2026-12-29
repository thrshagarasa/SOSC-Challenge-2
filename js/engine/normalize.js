/**
 * Text and language normalisation for the matching engine.
 * Nothing in this module touches the DOM.
 */

// ANSI colour/style codes, which often come along when copying from a terminal.
const ANSI_ESCAPE = /\u001B\[[0-?]*[ -/]*[@-~]/g;

const LANGUAGE_ALIASES = new Map([
  ['auto', 'auto'],
  ['auto detect', 'auto'],
  ['auto-detect', 'auto'],
  ['python', 'python'],
  ['py', 'python'],
  ['python3', 'python'],
  ['javascript', 'javascript'],
  ['js', 'javascript'],
  ['node', 'javascript'],
  ['nodejs', 'javascript'],
  ['java', 'java'],
  ['c', 'c-cpp'],
  ['c++', 'c-cpp'],
  ['cpp', 'c-cpp'],
  ['c-cpp', 'c-cpp'],
  ['html', 'html-css'],
  ['css', 'html-css'],
  ['html/css', 'html-css'],
  ['html-css', 'html-css'],
  ['git', 'git-shell'],
  ['shell', 'git-shell'],
  ['bash', 'git-shell'],
  ['sh', 'git-shell'],
  ['git/shell', 'git-shell'],
  ['git-shell', 'git-shell'],
]);

/**
 * Prepare raw text for pattern matching without changing the original input:
 * strip ANSI codes, normalise line endings and curly quotes, trim trailing
 * spaces on each line, and trim the whole string.
 *
 * @param {unknown} input
 * @returns {string}
 */
export function normalizeText(input) {
  return String(input ?? '')
    .replace(ANSI_ESCAPE, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+$/gm, '')
    .trim();
}

/**
 * Turn whatever the language <select> sent into a canonical language code.
 * Unknown values are returned lower-cased so callers can report them.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeLanguageSelection(value) {
  const key = String(value ?? '')
    .trim()
    .toLowerCase();

  if (!key) return 'auto';
  return LANGUAGE_ALIASES.get(key) ?? key;
}
