import {
  type FilterCondition,
  isWhereRule,
  type WhereExpression,
  type WhereNode,
  type WhereRule,
} from "../types/filter.type";
import {
  createCompoundFilter,
  getFilterItems,
  getFilterLogic,
} from "./filter-builder";

/**
 * Immutable edits on the root filter array (`WhereNode[]`, implicit AND)
 * used by filter chips, the bulk editor, and the advanced filter builder.
 */

/** Nesting level inside the advanced filter builder (0 = root). */
export type FilterGroupLevel = 0 | 1 | 2;

/** Deepest level that may hold a nested group. */
const MAX_FILTER_GROUP_LEVEL = 2;

/** Whether a condition takes no value (isEmpty / isNotEmpty). */
export function isValuelessCondition(condition: FilterCondition): boolean {
  return condition === "isEmpty" || condition === "isNotEmpty";
}

/** Rules at the root of the filter (the simple filter chips). */
export function getRootFilterRules(filter: WhereNode[] | null): WhereRule[] {
  return filter ? filter.filter(isWhereRule) : [];
}

/** Property IDs that already have a simple (root-level) rule. */
export function getRootRulePropertyIds(filter: WhereNode[] | null): string[] {
  return getRootFilterRules(filter).map((rule) => rule.property);
}

/** Replace every root rule on `propertyId` with `rule`. */
export function replaceRootRule(
  filter: WhereNode[],
  propertyId: string,
  rule: WhereRule
): WhereNode[] {
  return filter.map((node) =>
    isWhereRule(node) && node.property === propertyId ? rule : node
  );
}

/** Copy of `nodes` with the item at `index` replaced. */
export function replaceFilterNodeAt<T extends WhereNode>(
  nodes: readonly T[],
  index: number,
  node: T
): T[] {
  const next = [...nodes];
  next[index] = node;
  return next;
}

/**
 * Replace (or with `null`, remove) the advanced filter at the root.
 * Without a current filter or advanced filter index, the result is just the
 * new advanced filter. Returns `null` when nothing is left.
 */
export function replaceAdvancedFilter(
  filter: WhereNode[] | null,
  advancedFilterIndex: number | null,
  advanced: WhereNode | null
): WhereNode[] | null {
  if (!filter || advancedFilterIndex === null) {
    return advanced ? [advanced] : null;
  }
  if (advanced === null) {
    const remaining = filter.filter((_, i) => i !== advancedFilterIndex);
    return remaining.length > 0 ? remaining : null;
  }
  return replaceFilterNodeAt(filter, advancedFilterIndex, advanced);
}

/**
 * Move a simple rule into the advanced filter: drop root rules on its
 * property, then append it to the first root group (or create `{ and: [rule] }`
 * at the front). Returns `null` when nothing is left.
 */
export function moveRuleToAdvancedFilter(
  filter: WhereNode[],
  rule: WhereRule
): WhereNode[] | null {
  const existing = filter.find((node) => !isWhereRule(node));
  const items = filter.filter(
    (node) => !isWhereRule(node) || node.property !== rule.property
  );

  if (!existing || isWhereRule(existing)) {
    return [{ and: [rule] }, ...items];
  }

  const advanced = createCompoundFilter(getFilterLogic(existing), [
    ...getFilterItems(existing),
    rule,
  ]);
  const advancedIndex = items.findIndex((node) => !isWhereRule(node));
  const next =
    advancedIndex === -1
      ? items
      : replaceFilterNodeAt(items, advancedIndex, advanced);
  return next.length > 0 ? next : null;
}

/** Copy of a group with the item at `index` replaced, keeping its logic. */
export function replaceGroupItem(
  group: WhereExpression,
  index: number,
  item: WhereNode
): WhereExpression {
  return createCompoundFilter(
    getFilterLogic(group),
    replaceFilterNodeAt(getFilterItems(group), index, item)
  );
}

export interface FilterGroupCapabilities {
  /** A nested group can be added (below the max depth) */
  canAddGroup: boolean;
  /** The group holds exactly one item, so it can be unwrapped */
  canUnwrap: boolean;
  /** The group can be wrapped in another group without exceeding the max depth */
  canWrapGroup: boolean;
  /** Rules inside the group can be wrapped in a group */
  canWrapItems: boolean;
  /** Level of groups nested inside this one */
  nextLevel: FilterGroupLevel;
}

function toFilterGroupLevel(level: number): FilterGroupLevel {
  if (level <= 0) {
    return 0;
  }
  return level === 1 ? 1 : 2;
}

/** What the advanced filter builder allows for a group at `level`. */
export function getFilterGroupCapabilities(
  group: WhereExpression,
  level: FilterGroupLevel
): FilterGroupCapabilities {
  const items = getFilterItems(group);
  const belowMax = level < MAX_FILTER_GROUP_LEVEL;
  // Wrapping shifts all content down one level, so nested groups would overflow
  const hasNestedGroups = items.some((item) => !isWhereRule(item));
  return {
    canAddGroup: belowMax,
    canUnwrap: items.length === 1,
    canWrapGroup: belowMax && !hasNestedGroups,
    canWrapItems: belowMax,
    nextLevel: toFilterGroupLevel(level + 1),
  };
}
