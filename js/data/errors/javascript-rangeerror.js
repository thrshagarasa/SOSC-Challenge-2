/**
 * JavaScript — RangeError
 * A value is outside the range JavaScript accepts, or recursion never stops.
 */
export default {
  id: 'javascript-rangeerror',
  language: 'javascript',
  title: 'RangeError: value is outside the allowed range',
  patterns: [
    { pattern: /RangeError:\s*Maximum call stack size exceeded/i, weight: 100 },
    { pattern: /RangeError:\s*Invalid array length/i, weight: 100 },
    { pattern: /RangeError:\s*Invalid string length/i, weight: 100 },
    { pattern: /RangeError:\s*Invalid code point/i, weight: 100 },
    { pattern: /RangeError:\s*Invalid count value/i, weight: 100 },
    { pattern: /RangeError:\s*.*argument must be between \d+ and \d+/i, weight: 95 },
    { pattern: /RangeError.*\[ERR_OUT_OF_RANGE\]/i, weight: 95 },
    { pattern: /RangeError:\s*.*out of range/i, weight: 90 },
    { pattern: /RangeError:/i, weight: 25 },
  ],
  exclude: [],
  summary:
    "JavaScript received a value that is outside the range it can accept. Two common cases are an array length that is negative or too large, and a recursive function that keeps calling itself until the call stack overflows.",
  causes: [
    "A function calls itself without a stopping condition, so it overflows the call stack (`Maximum call stack size exceeded`).",
    "An array is created or resized with a negative, fractional, or too-large length (`new Array(-1)` or `array.length = -5`).",
    "A string or array is made far too long, for example by repeating text a huge number of times.",
    "A number argument is outside its allowed range, such as passing more than 100 digits to `toFixed()`.",
    "A recursive function's stopping condition is never reached because the input does not get closer to it on each call.",
  ],
  steps: [
    "Read the message first: `Maximum call stack size exceeded` means runaway recursion, while `Invalid array length` points to array creation or `.length`.",
    "For recursion, find the function that calls itself and add or fix a base case that returns without calling itself again.",
    "Make sure each recursive call moves toward that base case (for example `n - 1` instead of `n + 1`).",
    "For array length errors, check the value passed to `new Array(...)` or assigned to `.length`; it must be a non-negative whole number. Starting with `[]` and using `.push()` avoids the problem.",
    "If the message names a numeric argument or range, pass a value inside the allowed limits shown in the message, and avoid building one enormous string in a single step.",
  ],
  example: {
    wrong: `function countDown(n) {
  console.log(n);
  countDown(n - 1);
}
countDown(3);`,
    correct: `function countDown(n) {
  if (n <= 0) return;
  console.log(n);
  countDown(n - 1);
}
countDown(3);`,
    note: "The original function never stopped calling itself, so the call stack overflowed. The `if (n <= 0) return;` line is the base case that ends the recursion.",
  },
};
