"use client";

import { useCallback } from "react";

/** The slice of a TanStack Table instance the action bar reads. */
export interface SelectableTable {
  getFilteredSelectedRowModel: () => { rows: readonly unknown[] };
  toggleAllRowsSelected: (value?: boolean) => void;
}

export interface ActionBarSelectionOptions {
  /** Clear callback when selection lives outside a table (ListView, custom) */
  onClearSelection?: () => void;
  /** Selected count when selection lives outside a table */
  selectedCount?: number;
  /** Table whose row selection drives the bar (TableView) */
  table?: SelectableTable;
}

export interface ActionBarSelectionState {
  /** Clear the selection */
  clearSelection: () => void;
  /** Number of selected rows */
  selectedCount: number;
}

/**
 * Selection count and clear action for a bulk action bar, from either a
 * TanStack Table instance or an explicit count + clear callback.
 */
export function useActionBarSelection({
  table,
  selectedCount,
  onClearSelection,
}: ActionBarSelectionOptions): ActionBarSelectionState {
  const clearSelection = useCallback(() => {
    if (table) {
      table.toggleAllRowsSelected(false);
    } else if (onClearSelection) {
      onClearSelection();
    }
  }, [table, onClearSelection]);

  return {
    clearSelection,
    selectedCount: table
      ? table.getFilteredSelectedRowModel().rows.length
      : (selectedCount ?? 0),
  };
}
