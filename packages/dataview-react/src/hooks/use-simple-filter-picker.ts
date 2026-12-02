"use client";

import {
  createRuleFromProperty,
  getFilterableProperties,
  getFirstFilterableProperty,
  getRootRulePropertyIds,
  type PropertyMeta,
} from "@jingerpie/dataview-core";
import { useCallback, useMemo } from "react";
import { useAdvanceFilterBuilder } from "./use-advance-filter-builder";
import { useFilterParams } from "./use-filter-params";

export interface SimpleFilterPickerOptions {
  /**
   * Takes over adding a simple filter: when set, picking a property calls it
   * instead of adding the rule (the caller controls timing).
   */
  onAddFilter?: (property: PropertyMeta) => void;
  /** Called after an advanced filter was added */
  onAdvancedClick?: () => void;
}

export interface SimpleFilterPickerState {
  /** Add an advanced filter seeded with the first filterable property and open the builder */
  addAdvancedFilter: () => void;
  /** Add a simple filter rule for `property` */
  addFilter: (property: PropertyMeta) => void;
  /** Filterable properties without a simple rule yet, sorted by name */
  availableProperties: PropertyMeta[];
}

/**
 * State behind the "add filter" property picker.
 */
export function useSimpleFilterPicker(
  properties: readonly PropertyMeta[],
  { onAddFilter, onAdvancedClick }: SimpleFilterPickerOptions = {}
): SimpleFilterPickerState {
  const { filter, addFilter: addFilterNode } = useFilterParams();
  const { open: openAdvancedFilter } = useAdvanceFilterBuilder();

  const availableProperties = useMemo(
    () => getFilterableProperties(properties, getRootRulePropertyIds(filter)),
    [properties, filter]
  );

  const addFilter = useCallback(
    (property: PropertyMeta) => {
      if (onAddFilter) {
        onAddFilter(property);
        return;
      }
      addFilterNode(createRuleFromProperty(property));
    },
    [addFilterNode, onAddFilter]
  );

  // Advanced filters can use any property, including ones with a simple rule
  const addAdvancedFilter = useCallback(() => {
    const firstProperty = getFirstFilterableProperty(properties);
    if (!firstProperty) {
      return;
    }
    addFilterNode({ and: [createRuleFromProperty(firstProperty)] });
    openAdvancedFilter();
    onAdvancedClick?.();
  }, [properties, addFilterNode, openAdvancedFilter, onAdvancedClick]);

  return { addAdvancedFilter, addFilter, availableProperties };
}
