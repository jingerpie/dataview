"use client";

import {
  getRootFilterRules,
  type PropertyMeta,
  replaceRootRule,
  type WhereRule,
} from "@jingerpie/dataview-core";
import { useCallback, useMemo, useState } from "react";
import { useFilterParams } from "./use-filter-params";

export interface FilterBulkEditorState {
  /** Remove every filter, then call `onDeleteAll` */
  deleteAll: () => void;
  /** Property ID of the rule whose editor is open, or null */
  editingPropertyId: string | null;
  /** Close the picker and open the editor of the rule just added for `property` */
  onFilterAdded: (property: PropertyMeta) => void;
  /** Whether the "add filter" picker is open */
  pickerOpen: boolean;
  /** Simple (root-level) filter rules */
  rules: WhereRule[];
  /** Open (or with null, close) a rule's editor */
  setEditingPropertyId: (propertyId: string | null) => void;
  /** Open or close the "add filter" picker */
  setPickerOpen: (open: boolean) => void;
  /** Toggle a rule's editor */
  toggleEditing: (propertyId: string) => void;
  /** Replace the root rule on `propertyId` */
  updateRule: (propertyId: string, rule: WhereRule) => void;
}

/**
 * State for the bulk filter editor: the simple rules, which rule's editor is
 * open, the "add filter" picker, and delete-all.
 */
export function useFilterBulkEditor(
  onDeleteAll?: () => void
): FilterBulkEditorState {
  const { filter, setFilter, clearFilter } = useFilterParams();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(
    null
  );

  const rules = useMemo(() => getRootFilterRules(filter), [filter]);

  const updateRule = useCallback(
    (propertyId: string, rule: WhereRule) => {
      if (filter) {
        setFilter(replaceRootRule(filter, propertyId, rule));
      }
    },
    [filter, setFilter]
  );

  const deleteAll = useCallback(() => {
    clearFilter();
    onDeleteAll?.();
  }, [clearFilter, onDeleteAll]);

  const onFilterAdded = useCallback((property: PropertyMeta) => {
    setPickerOpen(false);
    setEditingPropertyId(String(property.id));
  }, []);

  const toggleEditing = useCallback((propertyId: string) => {
    setEditingPropertyId((current) =>
      current === propertyId ? null : propertyId
    );
  }, []);

  return {
    deleteAll,
    editingPropertyId,
    onFilterAdded,
    pickerOpen,
    rules,
    setEditingPropertyId,
    setPickerOpen,
    toggleEditing,
    updateRule,
  };
}
