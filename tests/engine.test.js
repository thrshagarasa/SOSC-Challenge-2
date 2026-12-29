import test from 'node:test';
import assert from 'node:assert/strict';

import { explainError, getSupportedErrors } from '../js/engine/index.js';

/** Realistic error messages: each must auto-detect and match its entry. */
const FIXTURES = [
  {
    name: 'Python NameError (traceback)',
    id: 'python-nameerror',
    language: 'python',
    message: `Traceback (most recent call last):
  File "main.py", line 3, in <module>
    print(total)
NameError: name 'total' is not defined`,
  },
  {
    name: 'Python NameError (with suggestion)',
    id: 'python-nameerror',
    language: 'python',
    message: "NameError: name 'totl' is not defined. Did you mean: 'total'?",
  },
  {
    name: 'Python SyntaxError (invalid syntax)',
    id: 'python-syntaxerror',
    language: 'python',
    message: `  File "main.py", line 2
    if True
           ^
SyntaxError: invalid syntax`,
  },
  {
    name: 'Python SyntaxError (unclosed bracket)',
    id: 'python-syntaxerror',
    language: 'python',
    message: "SyntaxError: '(' was never closed",
  },
  {
    name: 'Python SyntaxError (unterminated string with location)',
    id: 'python-syntaxerror',
    language: 'python',
    message: 'SyntaxError: unterminated string literal (detected at line 1)',
  },
  {
    name: 'Python TypeError (concatenate)',
    id: 'python-typeerror',
    language: 'python',
    message: `Traceback (most recent call last):
  File "main.py", line 2, in <module>
    print("Age: " + age)
TypeError: can only concatenate str (not "int") to str`,
  },
  {
    name: 'Python TypeError (not callable)',
    id: 'python-typeerror',
    language: 'python',
    message: "TypeError: 'int' object is not callable",
  },
  {
    name: 'Python TypeError (missing argument)',
    id: 'python-typeerror',
    language: 'python',
    message: "TypeError: greet() missing 1 required positional argument: 'name'",
  },
  {
    name: 'Python IndentationError',
    id: 'python-indentationerror',
    language: 'python',
    message: `  File "main.py", line 3
    total = 10
    ^
IndentationError: unexpected indent`,
  },
  {
    name: 'JavaScript ReferenceError (browser stack)',
    id: 'javascript-referenceerror',
    language: 'javascript',
    message: `Uncaught ReferenceError: userName is not defined
    at greet (app.js:4:13)
    at app.js:7:1`,
  },
  {
    name: 'JavaScript ReferenceError (before initialization)',
    id: 'javascript-referenceerror',
    language: 'javascript',
    message: "ReferenceError: Cannot access 'count' before initialization",
  },
  {
    name: 'JavaScript TypeError (reading property)',
    id: 'javascript-typeerror',
    language: 'javascript',
    message: `Uncaught TypeError: Cannot read properties of undefined (reading 'name')
    at greet (app.js:4:20)
    at app.js:7:1`,
  },
  {
    name: 'JavaScript TypeError (const assignment)',
    id: 'javascript-typeerror',
    language: 'javascript',
    message: 'TypeError: Assignment to constant variable.',
  },
  {
    name: 'JavaScript TypeError (not a function)',
    id: 'javascript-typeerror',
    language: 'javascript',
    message: 'Uncaught TypeError: user.getName is not a function',
  },
  {
    name: 'JavaScript SyntaxError (unexpected token)',
    id: 'javascript-syntaxerror',
    language: 'javascript',
    message: `/app.js:3
const numbers = [1, 2, 3;
                ^
SyntaxError: Unexpected token ';'`,
  },
  {
    name: 'JavaScript SyntaxError (duplicate declaration)',
    id: 'javascript-syntaxerror',
    language: 'javascript',
    message: "SyntaxError: Identifier 'count' has already been declared",
  },
  {
    name: 'JavaScript RangeError (call stack)',
    id: 'javascript-rangeerror',
    language: 'javascript',
    message: `RangeError: Maximum call stack size exceeded
    at countDown (app.js:3:3)
    at countDown (app.js:3:3)`,
  },
  {
    name: 'JavaScript RangeError (array length)',
    id: 'javascript-rangeerror',
    language: 'javascript',
    message: 'RangeError: Invalid array length',
  },
];

for (const fixture of FIXTURES) {
  test(`auto-detect: ${fixture.name}`, () => {
    const result = explainError({ errorMessage: fixture.message });

    assert.equal(result.status, 'matched');
    assert.equal(result.entry.id, fixture.id);
    assert.equal(result.entry.language, fixture.language);
    assert.equal(result.languageSource, 'detected');
    assert.ok(result.confidence >= 60);
  });

  test(`explicit language: ${fixture.name}`, () => {
    const result = explainError({ errorMessage: fixture.message, language: fixture.language });

    assert.equal(result.status, 'matched');
    assert.equal(result.entry.id, fixture.id);
    assert.equal(result.languageSource, 'selected');
  });
}

test('matched result contains complete explanation content without sharing KB references', () => {
  const result = explainError({ errorMessage: FIXTURES[0].message });

  assert.equal(result.status, 'matched');
  assert.equal(result.entry.languageLabel, 'Python');
  assert.equal(result.languageLabel, 'Python');
  assert.equal(result.selectedLanguage, 'auto');
  assert.equal(result.selectedLanguageLabel, 'Auto Detect');
  assert.equal(result.detectedLanguage, 'python');
  assert.ok(result.entry.summary.length > 40);
  assert.ok(result.entry.causes.length >= 3);
  assert.ok(result.entry.steps.length >= 3);
  assert.ok(result.entry.example.wrong.length > 0);
  assert.ok(result.entry.example.correct.length > 0);
  assert.ok(result.entry.example.note.length > 20);
});

test('unknown gibberish returns a no-match fallback without guessing a language', () => {
  const result = explainError({ errorMessage: 'Something completely unexpected happened.' });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'no-match');
  assert.equal(result.language, null);
  assert.equal(result.languageLabel, null);
});

test('a generic TypeError with no language clues is not guessed', () => {
  const result = explainError({ errorMessage: 'TypeError: something strange happened' });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'no-match');
  assert.equal(result.language, null);
});

test('ambiguous message asks the user to choose a language', () => {
  const result = explainError({ errorMessage: 'SyntaxError: unterminated string literal' });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'ambiguous-language');
});

test('selecting an unsupported language returns a specific fallback', () => {
  const result = explainError({
    errorMessage: 'Exception in thread "main" java.lang.NullPointerException',
    language: 'java',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'unsupported-language');
  assert.equal(result.selectedLanguage, 'java');
  assert.equal(result.selectedLanguageLabel, 'Java');
  assert.equal(result.language, null);
});

test('wrong language selection does not produce a false Python match for a JavaScript error', () => {
  const result = explainError({
    errorMessage: "Uncaught TypeError: Cannot read properties of undefined (reading 'name')",
    language: 'python',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'no-match');
  assert.equal(result.language, 'python');
});

test('wrong language selection does not produce a false JavaScript match for a Python error', () => {
  const result = explainError({
    errorMessage: "TypeError: unsupported operand type(s) for +: 'int' and 'str'",
    language: 'javascript',
  });

  assert.equal(result.status, 'unknown');
  assert.equal(result.reason, 'no-match');
  assert.equal(result.language, 'javascript');
});

test('empty error message throws a TypeError', () => {
  assert.throws(() => explainError({ errorMessage: '   \n\t ' }), TypeError);
  assert.throws(() => explainError({}), TypeError);
  assert.throws(() => explainError(), TypeError);
});

test('supported errors list groups four errors per language', () => {
  const groups = getSupportedErrors();

  assert.equal(groups.length, 2);
  assert.deepEqual(
    groups.map((group) => group.label),
    ['Python', 'JavaScript']
  );

  const names = Object.fromEntries(groups.map((group) => [group.language, group.errors.map((e) => e.title.split(':')[0])]));
  assert.deepEqual(names.python, ['NameError', 'SyntaxError', 'TypeError', 'IndentationError']);
  assert.deepEqual(names.javascript, ['ReferenceError', 'TypeError', 'SyntaxError', 'RangeError']);
});
