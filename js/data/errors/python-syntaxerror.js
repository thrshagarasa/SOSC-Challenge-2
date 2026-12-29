/**
 * Python — SyntaxError
 * Python could not parse the code because part of it is not valid Python grammar.
 */
export default {
  id: 'python-syntaxerror',
  language: 'python',
  title: 'SyntaxError: invalid Python syntax',
  patterns: [
    { pattern: /SyntaxError:\s*invalid syntax/i, weight: 100 },
    { pattern: /SyntaxError:\s*unexpected EOF while parsing/i, weight: 100 },
    { pattern: /SyntaxError:\s*.*was never closed/i, weight: 100 },
    { pattern: /SyntaxError:\s*unmatched ['")\]}]+/i, weight: 100 },
    { pattern: /SyntaxError:\s*expected ['":]/i, weight: 100 },
    { pattern: /SyntaxError:\s*unterminated string literal/i, weight: 95 },
    { pattern: /SyntaxError:\s*EOL while scanning string literal/i, weight: 95 },
    { pattern: /SyntaxError:\s*invalid (?:decimal literal|character)/i, weight: 95 },
    { pattern: /SyntaxError:\s*cannot assign to (?:literal|expression|function call|keyword)/i, weight: 95 },
    { pattern: /SyntaxError:\s*leading zeros in decimal integer literals/i, weight: 95 },
    { pattern: /SyntaxError:\s*positional argument follows keyword argument/i, weight: 95 },
    { pattern: /SyntaxError:\s*non-default argument follows default argument/i, weight: 95 },
    { pattern: /SyntaxError:/i, weight: 25 },
  ],
  // Never claim a JavaScript-style SyntaxError if the selector was set to Python.
  exclude: [
    /Unexpected (?:token|identifier|end of input|string|number|reserved word)/i,
    /Invalid or unexpected token/i,
    /missing \) after (?:argument|formal parameter)/i,
    /Identifier .+ has already been declared/i,
    /Missing initializer in const declaration/i,
    /Cannot use import statement outside a module/i,
    /Illegal return statement/i,
    /Invalid left-hand side in assignment/i,
    /missing ; before statement/i,
  ],
  summary:
    "Python could not understand the grammar of your code, so it stopped before running anything. Something on the reported line (or the line just above it) is written in a way Python does not allow.",
  causes: [
    "A colon (`:`) is missing at the end of an `if`, `for`, `while`, `def`, or `class` line.",
    "A bracket, parenthesis, or quotation mark is opened but never closed, or closed in the wrong place.",
    "A comma or operator is missing, or a keyword is misspelled.",
    "A comparison uses `=` instead of `==`, or code tries to assign a value to a literal such as `1 = x`.",
    "A string uses the wrong type of quote, or contains a stray character Python does not recognise.",
  ],
  steps: [
    "Read the last line of the traceback and note the line number it points to.",
    "Look at that line and the line directly above it: Python often notices a missing item at the start of the next line.",
    "If the line starts a block (`if`, `for`, `while`, `def`, `class`, `else`, `try`, `except`), make sure it ends with a colon.",
    "Check that every opening `(`, `[`, `{`, and quote has a matching closing partner, and remove any stray punctuation.",
    "Use `==` to compare two values and `=` only to assign a value to a variable, then run the program again.",
  ],
  example: {
    wrong: `for number in range(3)
    print(number)`,
    correct: `for number in range(3):
    print(number)`,
    note: "The `for` line must end with a colon (`:`). That colon tells Python that the indented line below it is the body of the loop.",
  },
};
