/** Copy of `items` with the item at `from` moved to `to`. */
export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number
): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) {
    return next;
  }
  next.splice(to, 0, moved);
  return next;
}

/**
 * Move the item keyed `activeKey` to the position of the item keyed
 * `overKey` (drag-and-drop drop semantics). Returns null when nothing moves:
 * same key, or either key not found.
 */
export function reorderByKey<T>(
  items: readonly T[],
  getKey: (item: T) => string,
  activeKey: string,
  overKey: string
): T[] | null {
  if (activeKey === overKey) {
    return null;
  }
  const from = items.findIndex((item) => getKey(item) === activeKey);
  const to = items.findIndex((item) => getKey(item) === overKey);
  if (from === -1 || to === -1) {
    return null;
  }
  return moveItem(items, from, to);
}
