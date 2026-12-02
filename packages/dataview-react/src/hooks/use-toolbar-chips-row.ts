"use client";

import {
  analyzeFilter,
  type FilterAnalysis,
  type WhereNode,
} from "@jingerpie/dataview-core";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useToolbarContext } from "../providers/toolbar-context";
import { useFilterParams } from "./use-filter-params";
import { useSortParams } from "./use-sort-params";

export interface ToolbarChipsRowState {
  /** Current filter */
  filter: WhereNode[] | null;
  /** Simple rules (chips) and the advanced filter, split from the filter */
  filterAnalysis: FilterAnalysis;
  /** Whether the row shows: something is active and the row is expanded */
  isVisible: boolean;
  /** Reset filters and sorts */
  reset: () => void;
  /** Replace the filter */
  setFilter: (filter: WhereNode[] | null) => void;
}

/**
 * State of the toolbar's filter/sort chips row. The row's expanded flag
 * lives in ToolbarContext; adding a filter or sort expands it.
 */
export function useToolbarChipsRow(): ToolbarChipsRowState {
  const { chipsRowVisible, setChipsRowVisible } = useToolbarContext();
  const { filter, setFilter, resetFilter } = useFilterParams();
  const { sort, resetSort } = useSortParams();

  const filterAnalysis = useMemo(() => analyzeFilter(filter), [filter]);
  const filterCount = filter?.length ?? 0;

  // Auto-expand when a filter or sort is added
  const controlCount = filterCount + sort.length;
  const prevControlCount = useRef(controlCount);
  useEffect(() => {
    if (controlCount > prevControlCount.current) {
      setChipsRowVisible(true);
    }
    prevControlCount.current = controlCount;
  }, [controlCount, setChipsRowVisible]);

  const reset = useCallback(() => {
    resetFilter();
    resetSort();
  }, [resetFilter, resetSort]);

  return {
    filter,
    filterAnalysis,
    isVisible: controlCount > 0 && chipsRowVisible,
    reset,
    setFilter,
  };
}
