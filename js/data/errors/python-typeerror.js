/**
 * Python — TypeError
 * An operation received a value of the wrong type (kind of data).
 */
export default {
  id: 'python-typeerror',
  language: 'python',
  title: 'TypeError: operation on the wrong type',
  patterns: [
    { pattern: /TypeError:\s*unsupported operand type/i, weight: 100 },
    { pattern: /TypeError:\s*can only concatenate\b/i, weight: 100 },
    { pattern: /TypeError:\s*not all arguments converted during string formatting/i, weight: 100 },
    { pattern: /TypeError:\s*['"][^'"]+['"] object is not (?:callable|subscriptable|iterable)/i, weight: 100 },
    { pattern: /TypeError:\s*object is not (?:callable|subscriptable|iterable)/i, weight: 100 },
    { pattern: /TypeError:\s*.*\btakes \d+ positional arguments?\b/i, weight: 100 },
    { pattern: /TypeError:\s*.*missing \d+ required (?:positional |keyword-only )?argument/i, weight: 100 },
    { pattern: /TypeError:\s*string indices must be integers/i, weight: 100 },
    { pattern: /TypeError:\s*can't multiply sequence by non-int/i, weight: 100 },
    { pattern: /TypeError:\s*.*argument must be (?:a )?str\b/i, weight: 95 },
    { pattern: /TypeError:\s*.*must be str, not/i, weight: 95 },
    { pattern: /TypeError:\s*int\(\) argument must be/i, weight: 95 },
    { pattern: /TypeError:\s*.*expected .* got/i, weight: 80 },
    { pattern: /TypeError:/i, weight: 25 },
  ],
  // Never claim a JavaScript-style TypeError if the selector was set to Python.
  exclude: [
    /Cannot read propert(?:y|ies) of/i,
    /Cannot set propert(?:y|ies) of/i,
    /is not a function/i,
    /Assignment to constant variable/i,
    /Cannot destructure property/i,
    /Cannot convert undefined or null to object/i,
    /Reduce of empty array/i,
    /Symbol\(Symbol\.iterator\)/i,
  ],
  summary:
    "Python received a value of the wrong type (kind of data) for an operation. For example, it may have tried to join text and a number, use a number as if it were a function, or call a function with the wrong number of arguments.",
  causes: [
    "Combining text and a number with `+`, such as `\"Age: \" + 15`.",
    "Calling a function with missing or extra arguments.",
    "Using a value as a function, list, or dictionary when it is not one (for example, a variable reused the name of a built-in function).",
    "Indexing a string with text instead of a number, or using a plain string where a dictionary was expected.",
    "Using the result of a function that returned `None` as if it were a value you can use.",
  ],
  steps: [
    "Read the message to see which operation failed (`+`, calling something with `()`, indexing with `[]`, or passing arguments) and find the line number in the traceback.",
    "Just before that line, check the values involved with `print(value)` and `print(type(value))`.",
    "Convert values explicitly when needed: use `str(number)` before joining with text, or `int(text)` before doing maths with a string.",
    "If a function call failed, compare the arguments you pass with the parameters in the `def` line and supply every required argument.",
    "If Python says an object is not callable or not subscriptable, check that you did not give a variable the same name as a function or list you still need.",
  ],
  example: {
    wrong: `age = 15
print("Age: " + age)`,
    correct: `age = 15
print("Age: " + str(age))`,
    note: "Python will not join text and a number automatically. `str(age)` turns the number into text first, so both sides of `+` are strings.",
  },
};
