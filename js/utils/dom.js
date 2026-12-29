/**
 * Small DOM helpers shared by the UI modules.
 */

/**
 * Return the first element matching a CSS selector within a scope.
 *
 * @param {string} selector
 * @param {ParentNode} [scope=document]
 * @returns {Element | null}
 */
export function $(selector, scope = document) {
  return scope.querySelector(selector);
}
