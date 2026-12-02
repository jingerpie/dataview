"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useSortParams } from "@jingerpie/dataview-react";
import { SortBulkEditor } from "@/registry/base-nova/components/dataview/sort/sort-bulk-editor";
import { SortPicker } from "@/registry/base-nova/components/dataview/sort/sort-picker";

interface SettingsSortProps {
  /** Additional class names, forwarded to the section's root component */
  className?: string;
  /** Callback after all sorts deleted */
  onDeleteAll?: () => void;
  /** Callback after sort is added */
  onSortAdded?: () => void;
  /** Available properties to sort by */
  properties: readonly PropertyMeta[];
}

/**
 * Sort section for settings panel.
 *
 * - No sorts: Shows SortPicker
 * - Has sorts: Shows SortBulkEditor
 */
function SettingsSort({
  className,
  properties,
  onSortAdded,
  onDeleteAll,
}: SettingsSortProps) {
  const { sort: sorts } = useSortParams();

  if (sorts.length === 0) {
    return (
      <SortPicker
        className={className}
        onAddSort={onSortAdded}
        properties={properties}
      />
    );
  }

  return (
    <SortBulkEditor
      className={className}
      onDeleteAll={onDeleteAll}
      properties={properties}
    />
  );
}

export { SettingsSort, type SettingsSortProps };
