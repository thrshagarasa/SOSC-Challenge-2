/**
 * Error knowledge base.
 *
 * Each file in ./errors/ describes one error:
 *  - id, language, title
 *  - patterns: regex rules with weights (higher = more specific)
 *  - exclude: regex rules that prevent false matches from other languages
 *  - summary, causes, steps
 *  - example: { wrong, correct, note }
 *
 * To add an error, create a file in ./errors/ and add it to this list.
 */
import pythonNameError from './errors/python-nameerror.js';
import pythonSyntaxError from './errors/python-syntaxerror.js';
import pythonTypeError from './errors/python-typeerror.js';
import pythonIndentationError from './errors/python-indentationerror.js';
import javascriptReferenceError from './errors/javascript-referenceerror.js';
import javascriptTypeError from './errors/javascript-typeerror.js';
import javascriptSyntaxError from './errors/javascript-syntaxerror.js';
import javascriptRangeError from './errors/javascript-rangeerror.js';

export const errorEntries = Object.freeze([
  pythonNameError,
  pythonSyntaxError,
  pythonTypeError,
  pythonIndentationError,
  javascriptReferenceError,
  javascriptTypeError,
  javascriptSyntaxError,
  javascriptRangeError,
]);
