import test from 'node:test';
import assert from 'node:assert/strict';

import { explainError } from '../js/engine/index.js';
import { detectLanguage } from '../js/engine/detect-language.js';
import { normalizeLanguageSelection, normalizeText } from '../js/engine/normalize.js';

test('detects Python from a traceback', () => {
  const result = detectLanguage(`Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(total)
NameError: name 'total' is not defined`);

  assert.equal(result.language, 'python');
  assert.ok(result.scores.python > result.scores.javascript);
});

test('detects JavaScript from a browser stack trace', () => {
  const result = detectLanguage(`Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at greet (app.js:4:20)
    at app.js:7:1`);

  assert.equal(result.language, 'javascript');
  assert.ok(result.scores.javascript > result.scores.python);
});

test('detects Python from a single error line', () => {
  assert.equal(detectLanguage("TypeError: 'int' object is not callable").language, 'python');
  assert.equal(detectLanguage('IndentationError: unexpected indent').language, 'python');
  assert.equal(detectLanguage('SyntaxError: invalid syntax').language, 'python');
});

test('detects JavaScript from a single error line', () => {
  assert.equal(detectLanguage('ReferenceError: x is not defined').language, 'javascript');
  assert.equal(detectLanguage('RangeError: Invalid array length').language, 'javascript');
  assert.equal(detectLanguage("SyntaxError: Unexpected token '<'").language, 'javascript');
});

test('does not guess when there are no clues', () => {
  assert.equal(detectLanguage('Something went wrong').language, null);
  assert.equal(detectLanguage('').language, null);
});

test('uses code snippet hints when the error message has no clues', () => {
  const python = detectLanguage('', 'def greet(name):\n    print(name)');
  const javascript = detectLanguage('', 'const total = 10;\nconsole.log(total);');

  assert.equal(python.language, 'python');
  assert.equal(javascript.language, 'javascript');
});

test('code snippet hints never override clear error-message signals', () => {
  const result = detectLanguage(
    'ReferenceError: userName is not defined',
    'def greet(name):\n    print(name)'
  );

  assert.equal(result.language, 'javascript');
});

test('code snippet context lets a generic typed error match the right language', () => {
  const js = explainError({
    errorMessage: 'TypeError: something odd happened',
    codeSnippet: 'const total = 10;\nconsole.log(total);',
  });
  const python = explainError({
    errorMessage: 'TypeError: something odd happened',
    codeSnippet: 'def greet(name):\n    print(name)',
  });

  assert.equal(js.status, 'matched');
  assert.equal(js.entry.id, 'javascript-typeerror');

  assert.equal(python.status, 'matched');
  assert.equal(python.entry.id, 'python-typeerror');
});

test('normalizeText strips ANSI codes, normalises newlines, curly quotes, and spacing', () => {
  const raw = '\u001b[31mNameError: name \u2018total\u2019 is not defined\u001b[0m\r\n';
  assert.equal(normalizeText(raw), "NameError: name 'total' is not defined");
  assert.equal(normalizeText('  a\u00a0b  \r\nc  '), 'a b\nc');
  assert.equal(normalizeText(null), '');
});

test('ANSI-coloured terminal errors still match', () => {
  const result = explainError({
    errorMessage: '\u001b[31mNameError: name \u2018total\u2019 is not defined\u001b[0m',
  });

  assert.equal(result.status, 'matched');
  assert.equal(result.entry.id, 'python-nameerror');
});

test('language selector values are normalised', () => {
  assert.equal(normalizeLanguageSelection(''), 'auto');
  assert.equal(normalizeLanguageSelection('  Auto Detect '), 'auto');
  assert.equal(normalizeLanguageSelection('python'), 'python');
  assert.equal(normalizeLanguageSelection('JS'), 'javascript');
  assert.equal(normalizeLanguageSelection('C++'), 'c-cpp');
  assert.equal(normalizeLanguageSelection('html/css'), 'html-css');
  assert.equal(normalizeLanguageSelection('Git/Shell'), 'git-shell');
  assert.equal(normalizeLanguageSelection('ruby'), 'ruby');
});

test('language aliases work through explainError', () => {
  const result = explainError({
    errorMessage: 'ReferenceError: total is not defined',
    language: 'JS',
  });

  assert.equal(result.status, 'matched');
  assert.equal(result.entry.id, 'javascript-referenceerror');
  assert.equal(result.languageSource, 'selected');
});
