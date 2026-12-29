import { errorEntries } from '../data/index.js';
import { normalizeText, normalizeLanguageSelection } from './normalize.js';
import { detectLanguage, LANGUAGE_LABELS } from './detect-language.js';
import { findMatches, DEFAULT_MIN_SCORE } from './match.js';

/**
 * Public API of the error explanation engine.
 *
 * explainError() never touches the DOM. It returns either:
 *   { status: 'matched', entry, language, languageSource, ... }
 *   { status: 'unknown', reason, language, languageLabel, ... }
 */

export const SUPPORTED_LANGUAGES = Object.freeze(['python', 'javascript']);

/**
 * Human-readable label for a language code, or null if unknown.
 *
 * @param {string | null | undefined} language
 * @returns {string | null}
 */
export function getLanguageLabel(language) {
  return LANGUAGE_LABELS[language] ?? null;
}

/**
 * Grouped list of errors currently covered, for the UI fallback panel.
 *
 * @returns {{ language: string, label: string, errors: { id: string, title: string }[] }[]}
 */
export function getSupportedErrors() {
  return SUPPORTED_LANGUAGES.map((language) => ({
    language,
    label: LANGUAGE_LABELS[language],
    errors: errorEntries
      .filter((entry) => entry.language === language)
      .map((entry) => ({ id: entry.id, title: entry.title })),
  }));
}

function buildMatched(match, info) {
  const entry = match.entry;

  return {
    status: 'matched',
    entry: {
      id: entry.id,
      language: entry.language,
      languageLabel: getLanguageLabel(entry.language),
      title: entry.title,
      summary: entry.summary,
      causes: [...entry.causes],
      steps: [...entry.steps],
      example: { ...entry.example },
    },
    language: info.language,
    languageLabel: getLanguageLabel(info.language),
    languageSource: info.languageSource,
    confidence: match.score,
    selectedLanguage: info.selectedLanguage,
    selectedLanguageLabel: info.selectedLanguageLabel,
    detectedLanguage: info.detectedLanguage,
    detectedLanguageLabel: info.detectedLanguageLabel,
  };
}

function buildUnknown(reason, info) {
  return {
    status: 'unknown',
    reason,
    ...info,
  };
}

/**
 * Explain a pasted error message.
 *
 * @param {object} input
 * @param {string} input.errorMessage Raw error text pasted by the user.
 * @param {string} [input.language='auto'] Selector value: 'auto', 'python', 'javascript', or others.
 * @param {string} [input.codeSnippet=''] Optional code snippet used only as a detection hint.
 * @returns {object} Matched or unknown result object.
 * @throws {TypeError} When errorMessage is empty or missing.
 */
export function explainError({ errorMessage, language = 'auto', codeSnippet = '' } = {}) {
  const message = normalizeText(errorMessage);
  if (!message) {
    throw new TypeError('explainError requires a non-empty errorMessage.');
  }

  const selectedLanguage = normalizeLanguageSelection(language);
  const detection = detectLanguage(message, codeSnippet);
  const detectedLanguage = detection.language;

  const baseInfo = {
    selectedLanguage,
    selectedLanguageLabel: getLanguageLabel(selectedLanguage),
    detectedLanguage,
    detectedLanguageLabel: getLanguageLabel(detectedLanguage),
  };

  // 1. The user picked a language explicitly.
  if (selectedLanguage !== 'auto') {
    if (!SUPPORTED_LANGUAGES.includes(selectedLanguage)) {
      return buildUnknown('unsupported-language', { ...baseInfo, language: null, languageLabel: null });
    }

    const matches = findMatches(message, errorEntries, { language: selectedLanguage, minScore: 1 });
    if (matches.length > 0) {
      return buildMatched(matches[0], {
        ...baseInfo,
        language: selectedLanguage,
        languageSource: 'selected',
      });
    }

    return buildUnknown('no-match', {
      ...baseInfo,
      language: selectedLanguage,
      languageLabel: getLanguageLabel(selectedLanguage),
    });
  }

  // 2. Auto Detect recognised the language from the message or snippet.
  if (detectedLanguage) {
    const matches = findMatches(message, errorEntries, { language: detectedLanguage, minScore: 1 });
    if (matches.length > 0) {
      return buildMatched(matches[0], {
        ...baseInfo,
        language: detectedLanguage,
        languageSource: 'detected',
      });
    }

    return buildUnknown('no-match', {
      ...baseInfo,
      language: detectedLanguage,
      languageLabel: getLanguageLabel(detectedLanguage),
    });
  }

  // 3. No language clues: only trust specific matches, and only if they agree on one language.
  const strongMatches = findMatches(message, errorEntries, { minScore: DEFAULT_MIN_SCORE });
  if (strongMatches.length === 0) {
    return buildUnknown('no-match', { ...baseInfo, language: null, languageLabel: null });
  }

  const best = strongMatches[0];
  const conflicting = strongMatches.find(
    (match) => match.entry.language !== best.entry.language && match.score === best.score
  );

  if (conflicting) {
    return buildUnknown('ambiguous-language', { ...baseInfo, language: null, languageLabel: null });
  }

  return buildMatched(best, {
    ...baseInfo,
    language: best.entry.language,
    languageSource: 'detected',
  });
}
