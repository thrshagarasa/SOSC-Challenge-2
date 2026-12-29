/**
 * Python — IndentationError
 * The spaces at the start of a line do not match Python's block rules.
 */
export default {
  id: 'python-indentationerror',
  language: 'python',
  title: 'IndentationError: unexpected or missing indentation',
  patterns: [
    { pattern: /IndentationError:\s*unexpected indent/i, weight: 100 },
    { pattern: /IndentationError:\s*expected an indented block/i, weight: 100 },
    { pattern: /IndentationError:\s*unindent does not match any outer indentation level/i, weight: 100 },
    { pattern: /IndentationError:/i, weight: 45 },
  ],
  exclude: [],
  summary:
    "Python uses indentation (the spaces at the start of a line) to show which lines belong together in a block. Here the spacing does not follow Python's rules, so Python cannot tell which lines should run inside a block and which should run after it.",
  causes: [
    "The line after an `if`, `for`, `while`, `def`, `class`, `try`, or `else` line that ends with a colon is not indented.",
    "A line has extra spaces at the beginning without an open block above it.",
    "Lines inside the same block are not lined up with each other.",
    "Tabs and spaces are mixed, or one block uses a different number of spaces than another.",
  ],
  steps: [
    "Go to the line number in the error message and look at it together with the line directly above it.",
    "If the line above ends with a colon (`:`), indent the body below it by four spaces.",
    "Remove unexpected leading spaces from any line that is not inside a block.",
    "Line up every statement in the same block with the same number of spaces.",
    "Replace tabs with spaces (most editors have an option such as 'Convert indentation to spaces'), then run again.",
  ],
  example: {
    wrong: `if 5 > 3:
print("Five is greater than three")`,
    correct: `if 5 > 3:
    print("Five is greater than three")`,
    note: "Every line that should run inside an `if` block must be indented. Adding four spaces before `print(...)` tells Python that the print belongs to the `if`.",
  },
};
