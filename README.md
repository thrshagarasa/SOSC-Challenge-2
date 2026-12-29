# ClearFix

ClearFix helps you make sense of common Python and JavaScript errors. Paste an error message to see what it means, likely causes, steps to fix it, and wrong and corrected code examples.

## The problem

Error messages can be hard to interpret, especially when you are learning to program. A traceback or stack trace may name an error without making clear what caused it or what to try next.

ClearFix gives beginners a structured explanation of a small set of common errors. Quick Explanation runs locally in the browser. The optional Ask AI mode sends the submitted error and optional code to the ClearFix backend and Google Gemini for processing.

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
- Quick Explanation remains local and works without an API key.
- Optional Ask AI mode for errors outside the built-in database, through a server-side API integration.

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

1. Select **Quick Explanation** for local matching, or **Ask AI** for errors outside the built-in list.
2. Paste the complete error message into **Error message**. Include the traceback or stack lines if available.
3. Leave **Language** set to **Auto Detect**, or select the language yourself.
4. Optionally paste nearby source code into **Code snippet**.
5. Select **Explain Error** and read the explanation and suggested fix. Ask AI says when the supplied information is insufficient rather than presenting an unsupported code fix.

If ClearFix cannot identify a matching entry, it displays a fallback with suggestions and the list of supported error types.

## Ask AI backend and privacy

Ask AI uses Google's official [`@google/genai` JavaScript SDK](https://github.com/googleapis/js-genai) and the Gemini API. The default model is **`gemini-3.5-flash-lite`**, documented by Google as a stable model whose standard input and output token pricing includes a free tier. The model can be overridden with `GEMINI_MODEL` in `.env`. Google applies account-, project-, region-, and rate-based eligibility/quotas; check the current [model page](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) and [pricing](https://ai.google.dev/gemini-api/docs/pricing). Quick Explanation does not call the backend or provider.

The Node.js backend serves the app and accepts `POST /api/explain`. It validates input, applies a local limit of 20 Ask AI requests per client address per 15 minutes, and calls Gemini with the API key kept on the server. Provider failures return a safe, category-specific message; credentials, raw provider responses, and submitted code are not logged or sent back to the browser. Google applies its own rate limits. Do not submit private code or secrets: Ask AI transmits the error and optional snippet to your server and Google.

### Configure a Gemini API key

1. Open [Google AI Studio's API key page](https://aistudio.google.com/apikey), sign in, and create a Gemini API key. Some Google Cloud projects may need verification to use the free tier.
2. In the project folder, create `.env` from the template only if `.env` does not already exist, then edit it:

   ```powershell
   if (!(Test-Path .env)) { Copy-Item .env.example .env }
   notepad .env
   ```

3. Set `GEMINI_API_KEY` to the key you created. Keep the key only in `.env`; `.env` is ignored by Git. Never paste it into browser code, a screenshot, chat, or a committed file. `.env.example` contains placeholders only. The default model line is `GEMINI_MODEL=gemini-3.5-flash-lite`.

Google currently lists standard Gemini 3.5 Flash-Lite input and output as free of charge on the free tier, subject to eligibility and quotas. Free-tier prompts may be used to improve Google's products under its terms. The local request cap does not guarantee provider availability or a cost ceiling if you later switch to a paid-tier model. Review Google's [pricing and terms](https://ai.google.dev/gemini-api/docs/pricing) before changing models. Automated tests use mocked Gemini SDK calls and do not require a real key.

## Requirements

- Windows 10 or later
- Node.js 18 or later and npm

The backend uses Node.js built-ins plus Google's `@google/genai` SDK.

## Install and run on Windows

Open PowerShell, move to the project directory, and start the backend and static server:

```powershell
cd "C:\path\to\SOSC-Challenge-2"
npm start
```

Then open [http://localhost:8000](http://localhost:8000) in your browser. Keep the PowerShell window open while using the app. Press **Ctrl+C** in that window to stop the server. Without `.env`/a key, Quick Explanation still works; Ask AI displays a configuration message.

Run `npm install` once to install the declared SDK dependency. For a different port, set `PORT` in `.env`.

## Run the tests

In a second PowerShell window, from the project directory, run:

```powershell
npm test
```

The tests use Node.js's built-in test runner. They cover the knowledge-base entries, language detection and normalization, error matching and fallback behavior, and backend validation/provider failure handling. AI provider calls are mocked; tests do not require a real key.

### Latest test result

Verified with Node.js `v24.19.0`:

```text
tests 69
pass 69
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
├── server.js
├── .env.example
├── .gitignore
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
    ├── engine.test.js
    └── server.test.js
```

## Technologies

- HTML for the application structure and form
- CSS for themes, code examples, and responsive layout
- JavaScript ES modules for the interface, language detection, matching engine, and Node.js backend
- Node.js built-in test runner (`node:test`) for automated tests
- Google Gemini API via the official `@google/genai` SDK, called only by the backend in Ask AI mode
