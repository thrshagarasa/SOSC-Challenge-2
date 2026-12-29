# ClearFix

ClearFix helps you make sense of common Python and JavaScript errors. Paste an error message to see what it means, likely causes, steps to fix it, and wrong and corrected code examples.

## The problem

Error messages can be hard to interpret, especially when you are learning to program. A traceback or stack trace may name an error without making clear what caused it or what to try next.

ClearFix gives beginners a structured explanation of a small set of common errors. It runs locally in the browser and does not upload pasted messages or code.

## Features

- Explanations for eight common errors: four Python and four JavaScript.
- Automatic language detection from error text, traceback or stack details, and optional code snippets.
- Manual language selection for Python and JavaScript.
- A plain-language summary, possible causes, ordered fixing steps, and wrong/corrected code examples for matched errors.
- A button to copy the **corrected code**. It uses the Clipboard API when available and falls back to the browser's legacy copy command.
- Clear fallback guidance for unknown, ambiguous, and unsupported-language errors.
- Light and dark themes, with the selected theme saved in browser storage. When no theme has been selected, ClearFix follows the system preference.
- Required-field validation for the error message.
- Responsive layout for desktop, tablet, and mobile.
- No application backend, external API, or third-party JavaScript dependency.

> ClearFix does not have a separate control for copying the full explanation. The copy button applies to the corrected code example.

## Supported errors

ClearFix currently includes these entries:

| Language | Error | Example message |
| --- | --- | --- |
| Python | `NameError` | `NameError: name 'total' is not defined` |
| Python | `SyntaxError` | `SyntaxError: invalid syntax` |
| Python | `TypeError` | `TypeError: unsupported operand type(s) for +: 'int' and 'str'` |
| Python | `IndentationError` | `IndentationError: unexpected indent` |
| JavaScript | `ReferenceError` | `ReferenceError: userName is not defined` |
| JavaScript | `TypeError` | `TypeError: Cannot read properties of undefined (reading 'name')` |
| JavaScript | `SyntaxError` | `SyntaxError: Unexpected token ';'` |
| JavaScript | `RangeError` | `RangeError: Maximum call stack size exceeded` |

These are the error types covered by the current knowledge base, not an exhaustive list of all possible Python or JavaScript errors. Other languages can be selected in the form, but they are not currently supported by the explanation engine.

## How to use ClearFix

1. Paste the complete error message into **Error message**. Include the traceback or stack lines if available.
2. Leave **Language** set to **Auto Detect**, or select Python or JavaScript yourself.
3. Optionally paste nearby source code into **Code snippet**. This can help detect the language when the error text is unclear.
4. Select **Explain Error**.
5. Read the explanation, possible causes, and numbered fix steps.
6. Compare the wrong and corrected examples. Select **Copy** on the corrected code card to copy that code.

If ClearFix cannot identify a matching entry, it displays a fallback with suggestions and the list of supported error types.

## Requirements

- Windows 10 or later
- Node.js 18 or later and npm, for running the test suite
- Python 3, for serving the app locally during development

The application itself has no npm runtime dependencies. Python is only used here as a local static file server.

## Install and run on Windows

Open PowerShell, move to the project directory, and start the local server:

```powershell
cd "C:\path\to\SOSC-Challenge-2"
py -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser. Keep the PowerShell window open while using the app. Press **Ctrl+C** in that window to stop the server.

No `npm install` step is needed because the project does not declare npm dependencies.

## Run the tests

In a second PowerShell window, from the project directory, run:

```powershell
npm test
```

The tests use Node.js's built-in test runner. They cover the knowledge-base entries, language detection and normalization, and error matching and fallback behavior.

### Latest test result

Verified with Node.js `v24.19.0`:

```text
tests 60
pass 60
fail 0
cancelled 0
skipped 0
todo 0
```

## Project structure

```text
.
├── index.html
├── package.json
├── README.md
├── css/
│   ├── base.css
│   ├── components.css
│   ├── explanation.css
│   └── layout.css
├── js/
│   ├── app.js
│   ├── data/
│   │   ├── index.js
│   │   └── errors/
│   │       ├── javascript-rangeerror.js
│   │       ├── javascript-referenceerror.js
│   │       ├── javascript-syntaxerror.js
│   │       ├── javascript-typeerror.js
│   │       ├── python-indentationerror.js
│   │       ├── python-nameerror.js
│   │       ├── python-syntaxerror.js
│   │       └── python-typeerror.js
│   ├── engine/
│   │   ├── detect-language.js
│   │   ├── index.js
│   │   ├── match.js
│   │   └── normalize.js
│   ├── ui/
│   │   ├── form.js
│   │   ├── result.js
│   │   └── theme.js
│   └── utils/
│       └── dom.js
└── tests/
    ├── data.test.js
    ├── detection.test.js
    └── engine.test.js
```

## Technologies

- HTML for the application structure and form
- CSS for themes, code examples, and responsive layout
- JavaScript ES modules for the interface, language detection, and matching engine
- Node.js built-in test runner (`node:test`) for automated tests
- Python's built-in `http.server` for local development serving
