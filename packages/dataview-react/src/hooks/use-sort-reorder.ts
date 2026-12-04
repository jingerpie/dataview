"use client";

import { reorderByKey } from "@jingerpie/dataview-core";
import { useCallback, useMemo } from "react";
import { useSortParams } from "./use-sort-params";

export interface SortReorderState {
  /** Sort rule ids (their property ids), in order, for a sortable list */
  ids: string[];
  /** Move the rule `activeId` to the position of `overId` (drop semantics) */
  reorder: (activeId: string, overId: string) => void;
}

/**
 * Drag-and-drop reordering of the active sort rules. Wire `reorder` to your
 * DnD library's drop event; nothing happens when the ids match or are unknown.
 */
export function useSortReorder(): SortReorderState {
  const { sort, setSort } = useSortParams();
  const ids = useMemo(() => sort.map((s) => s.property), [sort]);

  const reorder = useCallback(
    (activeId: string, overId: string) => {
      const next = reorderByKey(sort, (s) => s.property, activeId, overId);
      if (next) {
        setSort(next);
      }
    },
    [sort, setSort]
  );

  return { ids, reorder };
}
