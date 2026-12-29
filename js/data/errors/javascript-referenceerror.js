/**
 * JavaScript — ReferenceError
 * JavaScript tried to use a name that does not exist at that point in the program.
 */
export default {
  id: 'javascript-referenceerror',
  language: 'javascript',
  title: 'ReferenceError: name is not defined',
  patterns: [
    { pattern: /ReferenceError:\s*[A-Za-z_$][\w$]*\s+is not defined/i, weight: 100 },
    { pattern: /ReferenceError:\s*.*is not defined/i, weight: 95 },
    { pattern: /ReferenceError:\s*Cannot access\s+['"`][^'"`]+['"`]\s+before initialization/i, weight: 100 },
    { pattern: /ReferenceError:\s*Can't find variable:\s*\S+/i, weight: 100 },
    { pattern: /ReferenceError:/i, weight: 25 },
  ],
  exclude: [],
  summary:
    "JavaScript is trying to use a variable or function name that does not exist at that point in the program. The name may be misspelled, never declared, or declared in a different scope where this line cannot see it.",
  causes: [
    "Using a variable before declaring it with `let`, `const`, or `var`.",
    "A typo or different capitalisation in the name (`username` and `userName` are different).",
    "A variable created inside a function or block and then used outside it (scope).",
    "Reading a `let` or `const` variable before its declaration line is reached.",
    "Using a function, component, or library name without importing it first.",
  ],
  steps: [
    "Read the exact name from the message and find that line in your code.",
    "Compare the spelling and capitalisation with the place where the variable or function is declared.",
    "Declare the name before you use it, for example `let total = 0;`.",
    "If the value is created inside a function, declare it in the same scope or pass it in as a parameter.",
    "If the name comes from another file or library, add the missing `import` statement.",
  ],
  example: {
    wrong: `console.log(total);
let total = 10;`,
    correct: `let total = 10;
console.log(total);`,
    note: "A `let` variable does not exist until its declaration line runs. Declaring `total` before `console.log` makes the name available.",
  },
};
