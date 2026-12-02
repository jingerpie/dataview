import type { ReactNode } from "react";

/**
 * Resolve a composition slot: `undefined` (key absent) renders the built-in
 * part, `null` hides it, and any other node replaces it.
 */
export function resolveSlot(
  slot: ReactNode | undefined,
  builtIn: ReactNode
): ReactNode {
  return slot === undefined ? builtIn : slot;
}
