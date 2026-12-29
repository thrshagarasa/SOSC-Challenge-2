/**
 * JavaScript — SyntaxError
 * JavaScript could not parse the code because part of it is not valid grammar.
 */
export default {
  id: 'javascript-syntaxerror',
  language: 'javascript',
  title: 'SyntaxError: invalid JavaScript syntax',
  patterns: [
    { pattern: /SyntaxError:\s*Unexpected (?:token|identifier|string|number|reserved word)/i, weight: 100 },
    { pattern: /SyntaxError:\s*Unexpected end of input/i, weight: 100 },
    { pattern: /SyntaxError:\s*Invalid or unexpected token/i, weight: 100 },
    { pattern: /SyntaxError:\s*missing \) after (?:argument|formal parameter)/i, weight: 100 },
    { pattern: /SyntaxError:\s*Identifier .+ has already been declared/i, weight: 100 },
    { pattern: /SyntaxError:\s*Missing initializer in const declaration/i, weight: 100 },
    { pattern: /SyntaxError:\s*Invalid left-hand side in assignment/i, weight: 100 },
    { pattern: /SyntaxError:\s*Cannot use import statement outside a module/i, weight: 100 },
    { pattern: /SyntaxError:\s*Illegal return statement/i, weight: 100 },
    { pattern: /SyntaxError:\s*missing ; before statement/i, weight: 95 },
    { pattern: /SyntaxError:\s*unterminated string literal/i, weight: 95 },
    { pattern: /SyntaxError:/i, weight: 25 },
  ],
  // Never claim a Python-style SyntaxError if the selector was set to JavaScript.
  exclude: [
    /invalid syntax/i,
    /unexpected EOF while parsing/i,
    /was never closed/i,
    /unmatched ['")\]}]+/i,
    /expected ['":]/i,
    /invalid (?:decimal literal|character)/i,
    /cannot assign to (?:literal|expression|function call|keyword)/i,
    /leading zeros in decimal integer literals/i,
    /positional argument follows keyword argument/i,
    /non-default argument follows default argument/i,
    /detected at line/i,
  ],
  summary:
    "JavaScript could not parse your code because part of it does not follow the language's grammar, so the browser or Node stopped before running the script. The problem is usually a missing bracket, quote, comma, or keyword near the position in the error message.",
  causes: [
    "A parenthesis `()`, brace `{}`, or square bracket `[]` is missing, extra, or in the wrong place.",
    "A comma or quotation mark is missing in an object, array, or function call.",
    "The same variable is declared twice with `let` or `const` in the same scope.",
    "A `const` variable is declared without a value.",
    "`return` is used outside a function, or `import` is used in a script that is not loaded as a module.",
  ],
  steps: [
    "Note the line and column from the stack trace or browser console message.",
    "Look closely at that line and the line above it for a missing or extra bracket, brace, comma, or quote.",
    "Count the opening and closing brackets to make sure every `(`, `{`, and `[` has a matching partner.",
    "Check that each `const` has a value, and that no `let` or `const` name is declared twice in the same scope.",
    "If you are using `import`, load the script as a module (for example `<script type=\"module\">`) or remove the import.",
    "Fix the first error and run again; one syntax error can hide others.",
  ],
  example: {
    wrong: `const numbers = [1, 2, 3;
console.log(numbers);`,
    correct: `const numbers = [1, 2, 3];
console.log(numbers);`,
    note: "The array was missing its closing square bracket `]`. Every `[` needs a matching `]` before the statement ends.",
  },
};
