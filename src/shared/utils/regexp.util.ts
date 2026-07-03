/**
 * Escapes special regex characters in a string to prevent Regular Expression Denial of Service (ReDoS) or regex injection.
 */
export function escapeRegex(str: string): string {
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
}
