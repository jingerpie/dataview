"use client";

import {
  moveRuleToAdvancedFilter,
  type WhereRule,
} from "@jingerpie/dataview-core";
import { useCallback } from "react";
import { useAdvanceFilterBuilder } from "./use-advance-filter-builder";
import { useFilterParams } from "./use-filter-params";

export interface SimpleFilterActionsOptions {
  /** Called after the rule moved into the advanced filter */
  onAddToAdvanced?: () => void;
  /** Called after the rule was removed */
  onRemove?: () => void;
}

export interface SimpleFilterActionsState {
  /** Move the rule into the advanced filter and open the builder */
  addToAdvanced: () => void;
  /** Remove the rule's property from the filter */
  remove: () => void;
}

/**
 * Actions for a simple (root-level) filter rule: remove it, or move it into
 * the advanced filter (creating one if needed) and open the builder.
 */
export function useSimpleFilterActions(
  rule: WhereRule,
  { onAddToAdvanced, onRemove }: SimpleFilterActionsOptions = {}
): SimpleFilterActionsState {
  const { filter, setFilter, removeFilter } = useFilterParams();
  const openAdvanceFilterBuilder = useAdvanceFilterBuilder().open;

  const remove = useCallback(() => {
    removeFilter(rule.property);
    onRemove?.();
  }, [removeFilter, rule.property, onRemove]);

  const addToAdvanced = useCallback(() => {
    if (!filter) {
      return;
    }
    setFilter(moveRuleToAdvancedFilter(filter, rule));
    openAdvanceFilterBuilder();
    onAddToAdvanced?.();
  }, [filter, setFilter, rule, openAdvanceFilterBuilder, onAddToAdvanced]);

  return { addToAdvanced, remove };
}
