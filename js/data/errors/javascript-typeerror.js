/**
 * JavaScript — TypeError
 * A value was undefined, null, or the wrong kind of value for the operation.
 */
export default {
  id: 'javascript-typeerror',
  language: 'javascript',
  title: 'TypeError: value is missing, null, or the wrong type',
  patterns: [
    { pattern: /TypeError:.*Cannot read propert(?:y|ies) of (?:undefined|null)/i, weight: 100 },
    { pattern: /TypeError:.*Cannot set propert(?:y|ies) of (?:undefined|null)/i, weight: 100 },
    { pattern: /TypeError:\s*.*is not a function\b/i, weight: 100 },
    { pattern: /TypeError:\s*.*is not a constructor\b/i, weight: 100 },
    { pattern: /TypeError:.*Assignment to constant variable/i, weight: 100 },
    { pattern: /TypeError:\s*.*is not iterable\b/i, weight: 95 },
    { pattern: /TypeError:.*Cannot convert undefined or null to object/i, weight: 95 },
    { pattern: /TypeError:.*Cannot destructure property/i, weight: 95 },
    { pattern: /TypeError:.*Invalid attempt to (?:destructure|spread) non-iterable instance/i, weight: 95 },
    { pattern: /TypeError:.*Reduce of empty array with no initial value/i, weight: 95 },
    { pattern: /TypeError:.*Cannot create property .* on (?:string|number|boolean)/i, weight: 95 },
    { pattern: /TypeError:/i, weight: 25 },
  ],
  // Never claim a Python-style TypeError if the selector was set to JavaScript.
  exclude: [
    /unsupported operand type/i,
    /can only concatenate\b/i,
    /['"][^'"]+['"] object is not (?:callable|subscriptable|iterable)/i,
    /string indices must be integers/i,
    /missing \d+ required (?:positional |keyword-only )?argument/i,
    /\btakes \d+ positional arguments?\b/i,
    /not all arguments converted during string formatting/i,
    /can't multiply sequence by non-int/i,
    /argument must be str\b/i,
    /NoneType/i,
  ],
  summary:
    "JavaScript tried to do something with a value that is not the kind of value that operation needs. Often the value is `undefined` or `null` (nothing is there yet), or the code tried to call something that is not a function.",
  causes: [
    "Reading a property of `undefined` or `null`, such as a page element that was not found or data that has not loaded yet.",
    "Calling something that is not a function (a typo in a method name, or a variable holding a value instead of a function).",
    "Reassigning a variable that was declared with `const`.",
    "Destructuring or spreading `undefined` or `null`, for example when a function is called without an expected argument.",
    "Calling `.reduce()` on an empty array without providing an initial value.",
  ],
  steps: [
    "Read the operation named in the message (reading a property, calling a function, or assigning to a constant) and find the line in the stack trace.",
    "Just before that line, print the value with `console.log(value)` to see whether it is `undefined` or `null`.",
    "If the value is missing, trace where it should have come from: check the selector, function call, or data loading step.",
    "For `Assignment to constant variable`, use `let` if the value must change, or create a new variable instead.",
    "If the value should be an object, guard it before reading properties (for example `if (user) { ... }`) or provide a fallback with `user ?? {}`.",
    "For `.reduce()` on an empty array, pass an initial value as the second argument, such as `items.reduce(fn, 0)`.",
  ],
  example: {
    wrong: `const user = undefined;
console.log(user.name);`,
    correct: `const user = { name: "Maya" };
console.log(user.name);`,
    note: "You can only read `.name` from an object. The corrected code creates an object first; in real code, make sure the value is not `undefined` or `null` before accessing a property.",
  },
};
