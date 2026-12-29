import { $ } from '../utils/dom.js';
import { getSupportedErrors } from '../engine/index.js';

/**
 * Result panel renderer.
 *
 * Every piece of text — knowledge-base content, error titles, and anything
 * else shown to the user — is inserted with textContent or DOM text nodes.
 * No innerHTML is used anywhere in this module.
 */

const COPY_RESET_MS = 2000;
const SVG_NS = 'http://www.w3.org/2000/svg';

const ICONS = {
  check: [['polyline', { points: '20 6 9 17 4 12' }]],
  x: [
    ['line', { x1: '18', y1: '6', x2: '6', y2: '18' }],
    ['line', { x1: '6', y1: '6', x2: '18', y2: '18' }],
  ],
  copy: [
    ['rect', { x: '9', y: '9', width: '13', height: '13', rx: '2', ry: '2' }],
    ['path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' }],
  ],
  info: [
    ['circle', { cx: '12', cy: '12', r: '10' }],
    ['line', { x1: '12', y1: '16', x2: '12', y2: '12' }],
    ['line', { x1: '12', y1: '8', x2: '12.01', y2: '8' }],
  ],
  search: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['line', { x1: '21', y1: '21', x2: '16.65', y2: '16.65' }],
  ],
};

/**
 * Create a small decorative SVG icon without innerHTML.
 *
 * @param {keyof typeof ICONS} name
 * @param {{ className?: string, strokeWidth?: number }} [options]
 * @returns {SVGSVGElement}
 */
function createIcon(name, { className = '', strokeWidth = 2 } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', String(strokeWidth));
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (className) svg.setAttribute('class', className);

  for (const [tag, attrs] of ICONS[name]) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, value);
    }
    svg.append(node);
  }

  return svg;
}

/**
 * Create an element with an optional class name and text.
 * Text is always assigned with textContent.
 *
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 * @returns {HTMLElement}
 */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Older copy mechanism used when the async Clipboard API is unavailable
 * (non-secure context, old browser) or refuses the write.
 *
 * @param {string} text
 * @returns {boolean} Whether the browser accepted the copy command.
 */
function legacyCopyText(text) {
  if (typeof document.execCommand !== 'function') return false;

  const helper = el('textarea');
  helper.value = text;
  helper.setAttribute('readonly', '');
  helper.setAttribute('aria-hidden', 'true');
  helper.style.position = 'fixed';
  helper.style.top = '0';
  helper.style.left = '-9999px';
  document.body.append(helper);
  helper.select();

  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    helper.remove();
  }
}

/**
 * Copy text to the clipboard. Tries the modern Clipboard API first and falls
 * back to `document.execCommand('copy')` when that is unavailable or rejected.
 *
 * @param {string} text
 * @returns {Promise<void>}
 * @throws {Error} When both copy methods fail.
 */
async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Blocked by permissions, an unfocused document, or an insecure context.
    }
  }

  if (!legacyCopyText(text)) {
    throw new Error('The browser rejected the copy command.');
  }
}

/**
 * Build the "Copy" button for the corrected code example.
 *
 * @param {string} codeText
 * @returns {{ button: HTMLButtonElement, status: HTMLElement }}
 */
function createCopyButton(codeText) {
  const button = el('button', 'copy-btn');
  button.type = 'button';
  button.setAttribute('aria-label', 'Copy corrected code');

  const iconSlot = el('span', 'copy-btn-icon');
  iconSlot.append(createIcon('copy'));
  const label = el('span', 'copy-btn-label', 'Copy');

  const status = el('span', 'sr-only');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  button.append(iconSlot, label);

  let resetTimer = null;

  function renderCopyState(state) {
    const copied = state === 'copied';
    const failed = state === 'failed';

    iconSlot.replaceChildren(createIcon(copied ? 'check' : failed ? 'x' : 'copy'));
    label.textContent = copied ? 'Copied!' : failed ? 'Copy failed' : 'Copy';
    button.classList.toggle('copy-btn--copied', copied);
    button.classList.toggle('copy-btn--failed', failed);
    button.setAttribute('aria-label', copied ? 'Corrected code copied' : 'Copy corrected code');
  }

  function scheduleReset(delay) {
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      renderCopyState('idle');
      status.textContent = '';
    }, delay);
  }

  button.addEventListener('click', async () => {
    try {
      await copyTextToClipboard(codeText);
      renderCopyState('copied');
      status.textContent = 'Corrected code copied to clipboard.';
      scheduleReset(COPY_RESET_MS);
    } catch (error) {
      renderCopyState('failed');
      status.textContent = 'Could not copy automatically. Select the code and copy it manually.';
      scheduleReset(COPY_RESET_MS + 1000);
    }
  });

  return { button, status };
}

/**
 * Build one code panel (Wrong or Corrected) with an optional copy button.
 *
 * @param {{ variant: 'wrong' | 'correct', label: string, code: string, copyable?: boolean }} options
 * @returns {HTMLElement}
 */
function createCodeCard({ variant, label, code, copyable = false }) {
  const card = el('div', `code-card code-card--${variant}`);
  const head = el('div', 'code-card-head');

  const badge = el('span', `code-label code-label--${variant}`);
  badge.append(createIcon(variant === 'wrong' ? 'x' : 'check', { strokeWidth: 2.5 }), document.createTextNode(label));
  head.append(badge);

  let copyStatus = null;
  if (copyable) {
    const copy = createCopyButton(code);
    head.append(copy.button);
    copyStatus = copy.status;
  }

  const pre = el('pre', 'code-block');
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', variant === 'wrong' ? 'Wrong code example' : 'Corrected code example');
  pre.append(el('code', null, code));

  card.append(head, pre);
  if (copyStatus) card.append(copyStatus);

  return card;
}

/**
 * Build a bulleted or numbered list whose items are plain text.
 *
 * @param {string[]} items
 * @param {{ ordered?: boolean }} [options]
 * @returns {HTMLOListElement | HTMLUListElement}
 */
function createList(items, { ordered = false } = {}) {
  const list = el(ordered ? 'ol' : 'ul', ordered ? 'steps-list' : 'cause-list');
  for (const item of items) {
    list.append(el('li', null, item));
  }
  return list;
}

/**
 * Replace whatever the result panel is showing with a new node and update
 * the header status pill.
 *
 * @param {Node} node
 * @param {{ statusText: string, statusModifier?: string }} options
 */
function renderResult(node, { statusText, statusModifier }) {
  const result = $('#result');
  const emptyState = $('#result-empty');
  const mount = $('#result-content');
  const status = $('#result-status');
  const body = $('#result-body');

  if (!result || !emptyState || !mount || !status) return;

  mount.replaceChildren(node);
  emptyState.hidden = true;
  mount.hidden = false;

  // Start each new explanation at its top; the panel scrolls internally on
  // desktop, so a previous result's scroll position must not carry over.
  if (body) body.scrollTop = 0;

  status.classList.remove('status-pill--success', 'status-pill--notice');
  if (statusModifier) status.classList.add(statusModifier);
  status.textContent = statusText;

  // Bring the explanation into view on small screens; honour reduced-motion settings.
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  result.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}

/**
 * Build the shared explanation header: small badges plus the error title.
 *
 * @param {{ text: string, modifier?: string }[]} badges
 * @param {string} titleText
 * @returns {HTMLElement}
 */
function createHeader(badges, titleText) {
  const header = el('header', 'explanation-header');
  const meta = el('div', 'result-meta');

  for (const badge of badges) {
    const className = badge.modifier ? `meta-badge ${badge.modifier}` : 'meta-badge';
    meta.append(el('span', className, badge.text));
  }

  const title = el('h3', 'explanation-title', titleText);
  title.id = 'explanation-title';

  header.append(meta, title);
  return header;
}

/**
 * Build a titled section for the explanation body.
 *
 * @param {string} title
 * @param {...Node} children
 * @returns {HTMLElement}
 */
function createSection(title, ...children) {
  const section = el('section', 'explain-section');
  section.append(el('h4', 'explain-heading', title), ...children);
  return section;
}

/**
 * Render a matched knowledge-base explanation.
 *
 * @param {object} result Result returned by explainError() with status 'matched'.
 */
export function showExplanation(result) {
  const entry = result.entry;
  const root = el('article', 'explanation');
  root.setAttribute('aria-labelledby', 'explanation-title');

  const badges = [{ text: `${entry.languageLabel} error`, modifier: 'meta-badge--language' }];
  if (result.languageSource === 'detected') {
    badges.push({ text: 'Auto-detected', modifier: 'meta-badge--muted' });
  }

  root.append(createHeader(badges, entry.title));
  root.append(createSection('What this means', el('p', 'explain-text', entry.summary)));
  root.append(createSection('Possible causes', createList(entry.causes)));
  root.append(createSection('How to fix it', createList(entry.steps, { ordered: true })));

  const grid = el('div', 'code-grid');
  grid.append(
    createCodeCard({ variant: 'wrong', label: 'Wrong', code: entry.example.wrong }),
    createCodeCard({
      variant: 'correct',
      label: 'Corrected',
      code: entry.example.correct,
      copyable: true,
    })
  );

  const examples = createSection('Wrong code vs. corrected code', grid);

  if (entry.example.note) {
    const note = el('div', 'code-note');
    note.append(createIcon('info', { className: 'code-note-icon' }));

    const noteText = el('p', 'code-note-text');
    noteText.append(el('strong', null, 'Why this works: '), document.createTextNode(entry.example.note));
    note.append(noteText);
    examples.append(note);
  }

  root.append(examples);

  renderResult(root, {
    statusText: `${entry.languageLabel} · Match found`,
    statusModifier: 'status-pill--success',
  });
}

/**
 * Render the structured Ask AI response using text nodes only.
 *
 * @param {{ title: string, explanation: string, likely_cause: string, steps: string[], corrected_code: string, sufficient_information: boolean, missing_information: string }} result
 */
export function showAIExplanation(result) {
  const root = el('article', 'explanation');
  root.setAttribute('aria-labelledby', 'explanation-title');
  root.append(createHeader([
    { text: 'Ask AI', modifier: 'meta-badge--language' },
    { text: result.sufficient_information ? 'AI-generated' : 'More detail needed', modifier: 'meta-badge--muted' },
  ], result.title || 'Error explanation'));
  root.append(createSection('What this means', el('p', 'explain-text', result.explanation)));

  if (result.sufficient_information) {
    if (result.likely_cause) {
      root.append(createSection('Likely cause', el('p', 'explain-text', result.likely_cause)));
    }
    if (Array.isArray(result.steps) && result.steps.length) {
      root.append(createSection('How to fix it', createList(result.steps, { ordered: true })));
    }
    if (result.corrected_code) {
      const grid = el('div', 'code-grid');
      grid.append(createCodeCard({
        variant: 'correct',
        label: 'Suggested correction',
        code: result.corrected_code,
        copyable: true,
      }));
      root.append(createSection('Corrected code', grid));
    }
  } else {
    const notice = el('div', 'notice fallback-notice');
    const iconWrap = el('span', 'notice-icon');
    iconWrap.setAttribute('aria-hidden', 'true');
    iconWrap.append(createIcon('info'));
    const noticeBody = el('div', 'notice-content');
    noticeBody.append(
      el('p', 'notice-title', 'A reliable fix needs more context'),
      el('p', 'notice-text', result.missing_information || 'Add the full traceback and nearby code, then ask again.')
    );
    notice.append(iconWrap, noticeBody);
    root.append(notice);
  }

  renderResult(root, {
    statusText: 'Ask AI · Explanation ready',
    statusModifier: 'status-pill--success',
  });
}

/** Show a safe, user-facing Ask AI failure message. */
export function showAIError(message) {
  const root = el('article', 'explanation explanation--fallback');
  root.setAttribute('aria-labelledby', 'explanation-title');
  root.append(createHeader([{ text: 'Ask AI unavailable', modifier: 'meta-badge--muted' }], 'Could not get an AI explanation'));
  const notice = el('div', 'notice fallback-notice');
  const iconWrap = el('span', 'notice-icon');
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.append(createIcon('info'));
  const noticeBody = el('div', 'notice-content');
  noticeBody.append(el('p', 'notice-title', 'Try again'), el('p', 'notice-text', message));
  notice.append(iconWrap, noticeBody);
  root.append(notice);
  renderResult(root, { statusText: 'Ask AI unavailable', statusModifier: 'status-pill--notice' });
}

const GENERIC_TIPS = [
  'Paste the whole error message, including the last line that names the error and any traceback or stack lines.',
  'If the message is short, add the code around the line mentioned in the error to the Code snippet box.',
  'Pick the language yourself from the Language menu instead of Auto Detect.',
  'Search for the exact wording of the last error line; it usually points straight to the problem.',
];

/**
 * Pick advice that fits the reason nothing matched, so the tips never
 * contradict the message shown in the notice.
 *
 * @param {object} result Unknown result returned by explainError().
 * @returns {string[]}
 */
function tipsFor(result) {
  if (result.reason === 'unsupported-language') {
    return [
      'If this code is actually Python or JavaScript, set Language to Auto Detect (or pick that language) and select Explain Error again.',
      'Otherwise, ClearFix does not cover this language yet — it only handles Python and JavaScript errors.',
      'In the meantime, search for the exact wording of the last error line; it usually points straight to the problem.',
    ];
  }

  if (result.reason === 'ambiguous-language') {
    return [
      'Pick the language your code is written in from the Language menu, then select Explain Error again.',
      ...GENERIC_TIPS.slice(0, 2),
      GENERIC_TIPS[3],
    ];
  }

  return GENERIC_TIPS;
}

function headingFor(result) {
  if (result.reason === 'unsupported-language') return 'This language is not supported yet';
  if (result.reason === 'ambiguous-language') return 'Which language is this error from?';
  return 'No explanation for this error yet';
}

function noticeTitleFor(result) {
  if (result.reason === 'unsupported-language') return 'Not covered yet';
  if (result.reason === 'ambiguous-language') return 'One detail needed';
  return 'What happened';
}

function buildFallbackMessage(result) {
  if (result.reason === 'unsupported-language') {
    const label = result.selectedLanguageLabel || 'That language';
    return `${label} errors are not covered yet. ClearFix explains common Python and JavaScript errors. If this error is actually from Python or JavaScript, set Language to Auto Detect (or choose that language) and select Explain Error again.`;
  }

  if (result.reason === 'ambiguous-language') {
    return "This message looks like it could come from more than one language. Pick the language you're using from the Language menu and select Explain Error again.";
  }

  if (result.languageLabel) {
    return `I couldn't find this message in the ${result.languageLabel} error list. It may be a less common error, or part of the message may be missing.`;
  }

  return "I couldn't recognise this error or tell which language it comes from. ClearFix currently covers a small set of common Python and JavaScript errors.";
}

/**
 * Render the list of currently supported errors, grouped by language.
 *
 * @returns {HTMLElement}
 */
function buildCoveredErrors() {
  const wrapper = el('div', 'covered-groups');

  for (const group of getSupportedErrors()) {
    const groupEl = el('div', 'covered-group');
    groupEl.append(el('p', 'covered-label', group.label));

    const list = el('ul', 'covered-list');
    for (const error of group.errors) {
      // Titles look like "NameError: name is not defined"; show the error name as a chip.
      list.append(el('li', 'covered-item', error.title.split(':')[0]));
    }

    groupEl.append(list);
    wrapper.append(groupEl);
  }

  return wrapper;
}

/**
 * Render the graceful fallback shown when no knowledge-base entry matches.
 *
 * @param {object} result Unknown result returned by explainError().
 */
export function showFallback(result) {
  const root = el('article', 'explanation explanation--fallback');
  root.setAttribute('aria-labelledby', 'explanation-title');

  const badges = [{ text: 'No match', modifier: 'meta-badge--muted' }];
  if (result.reason === 'no-match' && result.languageLabel) {
    badges.push({ text: `${result.languageLabel}`, modifier: 'meta-badge--language' });
  }
  root.append(createHeader(badges, headingFor(result)));

  const notice = el('div', 'notice fallback-notice');
  const iconWrap = el('span', 'notice-icon');
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.append(createIcon('info'));

  const noticeBody = el('div', 'notice-content');
  noticeBody.append(
    el('p', 'notice-title', noticeTitleFor(result)),
    el('p', 'notice-text', buildFallbackMessage(result))
  );
  notice.append(iconWrap, noticeBody);
  root.append(notice);

  root.append(createSection('What you can try', createList(tipsFor(result), { ordered: true })));
  root.append(createSection('Covered right now', buildCoveredErrors()));

  renderResult(root, {
    statusText: 'No match found',
    statusModifier: 'status-pill--notice',
  });
}

/**
 * Last-resort message if the engine itself throws unexpectedly.
 * The error is logged by the caller; nothing technical is shown to the user.
 */
export function showUnexpectedError() {
  const root = el('article', 'explanation explanation--fallback');
  root.setAttribute('aria-labelledby', 'explanation-title');
  root.append(createHeader([{ text: 'Something went wrong', modifier: 'meta-badge--muted' }], 'Could not read that error'));

  const notice = el('div', 'notice fallback-notice');
  const iconWrap = el('span', 'notice-icon');
  iconWrap.setAttribute('aria-hidden', 'true');
  iconWrap.append(createIcon('info'));

  const noticeBody = el('div', 'notice-content');
  noticeBody.append(
    el('p', 'notice-title', 'Try again'),
    el(
      'p',
      'notice-text',
      'Nothing you pasted left your browser. Check the error text and select Explain Error again. If it keeps happening, reload the page.'
    )
  );
  notice.append(iconWrap, noticeBody);
  root.append(notice);

  renderResult(root, {
    statusText: 'Could not read input',
    statusModifier: 'status-pill--notice',
  });
}
