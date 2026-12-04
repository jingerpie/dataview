"use client";

import {
  extractSelectValues,
  toggleValue,
  toggleValues,
} from "@jingerpie/dataview-core";

export interface MultiValueFilterState {
  /** Clear the selection */
  clearAll: () => void;
  /** Deselect `value` */
  remove: (value: string) => void;
  /** Selected values, in selection order */
  selectedValues: string[];
  /** Select or deselect `value` */
  toggle: (value: string) => void;
  /** Select (checked) or deselect (unchecked) every value of a group */
  toggleGroup: (groupValues: string[], checked: boolean) => void;
}

/**
 * Selection editing for multi-value filters (select, multiSelect, status).
 * Reads the rule value and reports each change through `onValueChange`.
 */
export function useMultiValueFilter(
  value: unknown,
  onValueChange: (value: string[]) => void
): MultiValueFilterState {
  const selectedValues = extractSelectValues(value);
  return {
    clearAll: () => onValueChange([]),
    remove: (v) => onValueChange(selectedValues.filter((s) => s !== v)),
    selectedValues,
    toggle: (v) => onValueChange(toggleValue(selectedValues, v)),
    toggleGroup: (groupValues, checked) =>
      onValueChange(toggleValues(selectedValues, groupValues, checked)),
  };
}
