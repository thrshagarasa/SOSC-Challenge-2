import { normalizeText } from './normalize.js';

/**
 * Language detection for Python and JavaScript error output.
 *
 * Every signal adds a weight. Clear format markers (tracebacks, stack frames)
 * score highest, error-name/message phrasing scores next, and optional code
 * snippet hints contribute at most MAX_CODE_SCORE so they never override the
 * error message itself.
 */

export const LANGUAGE_LABELS = Object.freeze({
  auto: 'Auto Detect',
  python: 'Python',
  javascript: 'JavaScript',
  java: 'Java',
  'c-cpp': 'C/C++',
  'html-css': 'HTML/CSS',
  'git-shell': 'Git/Shell',
});

export const MIN_LANGUAGE_SCORE = 10;
const MAX_CODE_SCORE = 12;

const PYTHON_MESSAGE_SIGNALS = [
  { pattern: /Traceback \(most recent call last\)/i, weight: 50 },
  { pattern: /^\s*File\s+".+",\s+line\s+\d+/im, weight: 40 },
  {
    pattern:
      /\b(?:NameError|IndentationError|TabError|KeyError|IndexError|AttributeError|ModuleNotFoundError|ImportError|ValueError|FileNotFoundError|UnboundLocalError|ZeroDivisionError|RecursionError|AssertionError|OverflowError|StopIteration)\b/,
    weight: 45,
  },
  { pattern: /\bname\s+['"][^'"]+['"]\s+is not defined/i, weight: 30 },
  { pattern: /unsupported operand type/i, weight: 55 },
  { pattern: /can only concatenate/i, weight: 55 },
  { pattern: /['"][^'"]+['"] object is not (?:callable|subscriptable|iterable)/i, weight: 55 },
  { pattern: /missing \d+ required (?:positional |keyword-only )?argument/i, weight: 55 },
  { pattern: /\btakes \d+ positional arguments?\b/i, weight: 50 },
  { pattern: /string indices must be integers/i, weight: 55 },
  { pattern: /not all arguments converted during string formatting/i, weight: 55 },
  { pattern: /can't multiply sequence by non-int/i, weight: 55 },
  { pattern: /\bNoneType\b/, weight: 35 },
  { pattern: /object is not (?:callable|subscriptable)/i, weight: 30 },
  {
    pattern:
      /SyntaxError:\s*(?:invalid syntax|unexpected EOF while parsing|.*was never closed|unmatched|expected ['":])/i,
    weight: 45,
  },
  { pattern: /invalid decimal literal/i, weight: 45 },
  { pattern: /detected at line \d+/i, weight: 35 },
  { pattern: /Perhaps you forgot a comma/i, weight: 45 },
  { pattern: /cannot assign to (?:literal|expression|function call)/i, weight: 45 },
  { pattern: /IndentationError:/, weight: 50 },
  { pattern: /<module>/, weight: 15 },
];

const JAVASCRIPT_MESSAGE_SIGNALS = [
  { pattern: /\bReferenceError:/, weight: 60 },
  { pattern: /\bRangeError:/, weight: 55 },
  { pattern: /^\s*at\s+.+:\d+:\d+\)?\s*$/m, weight: 45 },
  { pattern: /\bUncaught\b/, weight: 20 },
  { pattern: /Cannot read propert(?:y|ies) of (?:undefined|null)/i, weight: 55 },
  { pattern: /Cannot set propert(?:y|ies) of (?:undefined|null)/i, weight: 55 },
  { pattern: /\bis not a function\b/i, weight: 50 },
  { pattern: /Assignment to constant variable/i, weight: 55 },
  { pattern: /Cannot destructure property/i, weight: 55 },
  { pattern: /Cannot convert undefined or null to object/i, weight: 55 },
  { pattern: /Reduce of empty array/i, weight: 55 },
  { pattern: /\bis not a constructor\b/i, weight: 50 },
  { pattern: /Invalid attempt to (?:destructure|spread) non-iterable instance/i, weight: 55 },
  { pattern: /Cannot create property .* on (?:string|number|boolean)/i, weight: 50 },
  { pattern: /\bis not iterable\b/i, weight: 45 },
  {
    pattern:
      /SyntaxError:\s*(?:Unexpected (?:token|identifier|end of input|string|number|reserved word)|Invalid or unexpected token|missing \) after (?:argument|formal parameter)|Identifier .+ has already been declared|Missing initializer in const declaration|Invalid left-hand side in assignment|Cannot use import statement outside a module|Illegal return statement)/i,
    weight: 45,
  },
  { pattern: /missing ; before statement/i, weight: 40 },
  { pattern: /\.(?:js|mjs|cjs):\d+(?::\d+)?/i, weight: 30 },
  { pattern: /\[ERR_[A-Z_]+\]/, weight: 35 },
];

const PYTHON_CODE_SIGNALS = [
  { pattern: /^\s*def\s+[A-Za-z_]\w*\s*\(.*\)\s*:/m, weight: 8 },
  { pattern: /\bprint\s*\(/, weight: 5 },
  { pattern: /\belif\b/, weight: 8 },
  { pattern: /\bNone\b/, weight: 5 },
  { pattern: /\b(?:True|False)\b/, weight: 5 },
  { pattern: /^\s*for\s+[A-Za-z_]\w*\s+in\s+.+:/m, weight: 6 },
  { pattern: /^\s*(?:from\s+[\w.]+\s+)?import\s+[\w.]+/m, weight: 4 },
  { pattern: /\brange\s*\(/, weight: 4 },
  { pattern: /^\s*#.*$/m, weight: 3 },
];

const JAVASCRIPT_CODE_SIGNALS = [
  { pattern: /\bconst\s+[A-Za-z_$][\w$]*\s*=/, weight: 8 },
  { pattern: /\blet\s+[A-Za-z_$][\w$]*\s*=/, weight: 8 },
  { pattern: /\bvar\s+[A-Za-z_$][\w$]*\s*=/, weight: 6 },
  { pattern: /\bfunction\s+[\w$]*\s*\(/, weight: 6 },
  { pattern: /=>/, weight: 8 },
  { pattern: /console\.log\s*\(/, weight: 8 },
  { pattern: /\b(?:document|window)\./, weight: 6 },
  { pattern: /===|!==/, weight: 5 },
  { pattern: /\b(?:true|false|null|undefined)\b/, weight: 3 },
  { pattern: /\brequire\s*\(/, weight: 5 },
  { pattern: /\bimport\s+.+\s+from\s+['"]/, weight: 4 },
];

/**
 * @param {string} text
 * @param {{ pattern: RegExp, weight: number }[]} signals
 * @returns {number}
 */
function sumWeights(text, signals) {
  if (!text) return 0;

  let total = 0;
  for (const signal of signals) {
    if (signal.pattern.test(text)) {
      total += signal.weight;
    }
  }
  return total;
}

/**
 * Detect whether an error message (and optional code snippet) looks like
 * Python or JavaScript.
 *
 * @param {string} errorMessage
 * @param {string} [codeSnippet]
 * @returns {{ language: 'python' | 'javascript' | null, scores: { python: number, javascript: number } }}
 */
export function detectLanguage(errorMessage, codeSnippet = '') {
  const message = normalizeText(errorMessage);
  const code = normalizeText(codeSnippet);

  const pythonMessage = sumWeights(message, PYTHON_MESSAGE_SIGNALS);
  const javascriptMessage = sumWeights(message, JAVASCRIPT_MESSAGE_SIGNALS);
  const pythonCode = Math.min(sumWeights(code, PYTHON_CODE_SIGNALS), MAX_CODE_SCORE);
  const javascriptCode = Math.min(sumWeights(code, JAVASCRIPT_CODE_SIGNALS), MAX_CODE_SCORE);

  const scores = {
    python: pythonMessage + pythonCode,
    javascript: javascriptMessage + javascriptCode,
  };

  let language = null;
  if (Math.max(scores.python, scores.javascript) >= MIN_LANGUAGE_SCORE) {
    if (scores.python > scores.javascript) language = 'python';
    else if (scores.javascript > scores.python) language = 'javascript';
  }

  return { language, scores };
}
