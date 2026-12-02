"use client";

import {
  addCondition,
  addGroup,
  changeLogic,
  duplicateItem,
  type FilterGroupCapabilities,
  type FilterGroupLevel,
  getFilterGroupCapabilities,
  getFilterItems,
  getFilterLogic,
  getFirstFilterableProperty,
  type PropertyMeta,
  removeItem,
  replaceGroupItem,
  updateCondition,
  type WhereExpression,
  type WhereNode,
  type WhereRule,
  wrapInGroup,
} from "@jingerpie/dataview-core";

export interface FilterGroupEditorOptions {
  /** The group being edited */
  filter: WhereExpression;
  /** Nesting level of the group (0 = root) */
  level: FilterGroupLevel;
  /** Called with the updated group */
  onChange: (filter: WhereExpression) => void;
  /** Called with the group's only item when it is unwrapped */
  onUnwrap?: (item: WhereNode) => void;
  /** Available properties (the first filterable one seeds new groups) */
  properties: readonly PropertyMeta[];
}

export interface FilterGroupEditorState extends FilterGroupCapabilities {
  /** Append a rule to the group */
  addRule: (rule: WhereRule) => void;
  /** Append a nested AND group seeded with the first filterable property */
  addSubgroup: () => void;
  /** Set the group's AND/OR logic */
  changeLogic: (logic: "and" | "or") => void;
  /** Duplicate the item at `index` */
  duplicateItem: (index: number) => void;
  /** The group's items */
  items: WhereNode[];
  /** The group's logic */
  logic: "and" | "or";
  /** Remove the item at `index` (an emptied group is kept) */
  removeItem: (index: number) => void;
  /** Replace the item at `index` (nested group edits, unwrapped groups) */
  replaceItem: (index: number, item: WhereNode) => void;
  /** Replace the group with its only item (no-op unless it has exactly one) */
  unwrap: () => void;
  /** Replace the rule at `index` */
  updateRule: (index: number, rule: WhereRule) => void;
  /** Wrap the item at `index` in a new AND group */
  wrapItem: (index: number) => void;
}

/**
 * Editing operations and capabilities for one group of the advanced filter
 * builder. Every operation calls `onChange` with a new group.
 */
export function useFilterGroupEditor({
  filter,
  level,
  onChange,
  onUnwrap,
  properties,
}: FilterGroupEditorOptions): FilterGroupEditorState {
  const items = getFilterItems(filter);

  return {
    ...getFilterGroupCapabilities(filter, level),
    items,
    logic: getFilterLogic(filter),
    addRule: (rule) => onChange(addCondition(filter, [], rule)),
    addSubgroup: () => {
      const first = getFirstFilterableProperty(properties);
      onChange(addGroup(filter, [], "and", first?.id ? String(first.id) : ""));
    },
    changeLogic: (logic) => onChange(changeLogic(filter, [], logic)),
    duplicateItem: (index) => onChange(duplicateItem(filter, [index])),
    removeItem: (index) => onChange(removeItem(filter, [index])),
    replaceItem: (index, item) =>
      onChange(replaceGroupItem(filter, index, item)),
    unwrap: () => {
      const [only] = items;
      if (items.length === 1 && only && onUnwrap) {
        onUnwrap(only);
      }
    },
    updateRule: (index, rule) =>
      onChange(updateCondition(filter, [index], rule)),
    wrapItem: (index) => onChange(wrapInGroup(filter, [index], "and")),
  };
}
