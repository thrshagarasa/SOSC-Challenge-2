/**
 * Python — NameError
 * Python reached a name (variable, function, or module) that does not exist yet.
 */
export default {
  id: 'python-nameerror',
  language: 'python',
  title: 'NameError: name is not defined',
  patterns: [
    { pattern: /NameError:\s*name\s+['"][^'"]+['"]\s+is not defined/i, weight: 100 },
    { pattern: /NameError:\s*name\s+\S+\s+is not defined/i, weight: 90 },
    { pattern: /NameError:/i, weight: 25 },
  ],
  exclude: [],
  summary:
    "Python does not recognise a name (a variable, function, or module) that you tried to use. Either the name has not been created yet at that point in the program, or it is spelled differently from where you created it.",
  causes: [
    "The variable is used before it is given a value.",
    "The name is misspelled or has different capitalisation (total and Total are different names).",
    "The variable was created inside a function and is used outside that function.",
    "A function, module, or import you are trying to use has not been defined or imported yet.",
  ],
  steps: [
    "Find the name inside quotes in the error message and the line number in the traceback above it.",
    "Compare the spelling and capitalisation with the place where you created the variable, function, or import.",
    "Create the variable (or import the module) before the line that uses it.",
    "If the variable belongs inside a function, define it there or pass it in as a parameter.",
    "Run the program again and check whether the error has moved to a different line.",
  ],
  example: {
    wrong: `print(total)
total = 10`,
    correct: `total = 10
print(total)`,
    note: "Python runs code from top to bottom, so `total` must be assigned before `print(total)` uses it. Moving the assignment above the print fixes the name.",
  },
};
