"use client";

import type { GroupConfigInput, PropertyMeta } from "@jingerpie/dataview-core";
import { useQueryParamsState } from "../providers/query-params-context";
import { useToolbarContext } from "../providers/toolbar-context";

export interface GroupingPropertyNames {
  /** Display name of the board column property, if columns are configured */
  columnPropertyName: string | undefined;
  /** Display name of the group property, if grouping is active */
  groupPropertyName: string | undefined;
  /** Whether a column config exists (board view) */
  hasColumn: boolean;
}

/**
 * Display name of the property a config points at. Falls back to the id when
 * the property has no name or is not in the schema.
 */
function resolvePropertyName(
  config: GroupConfigInput | null | undefined,
  properties: readonly PropertyMeta[]
): string | undefined {
  const propertyId = config?.propertyId;
  if (!propertyId) {
    return;
  }
  const meta = properties.find((p) => p.id === propertyId);
  return meta?.name ?? propertyId;
}

/**
 * Display names of the current group and column properties, for settings UI
 * that shows "Group: Category" style summaries.
 * Must be used inside DataViewProvider.
 */
export function useGroupingPropertyNames(): GroupingPropertyNames {
  const { properties } = useToolbarContext();
  const { column, group } = useQueryParamsState();

  return {
    columnPropertyName: resolvePropertyName(column, properties),
    groupPropertyName: resolvePropertyName(group, properties),
    hasColumn: column != null,
  };
}
