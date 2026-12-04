"use client";

import {
  createGroupConfig,
  getGroupableProperties,
  type PropertyMeta,
} from "@jingerpie/dataview-core";
import { useCallback, useMemo } from "react";
import { type GroupingMode, useGroupingParams } from "./use-grouping-params";

export interface GroupPropertyPickerState {
  /** Remove the grouping */
  clearGroup: () => void;
  /** Groupable properties, sorted by name */
  groupableProperties: PropertyMeta[];
  /** Property ID currently grouped by, or null */
  property: string | null;
  /** Group by `property` with its default config; returns whether it applied */
  selectGroup: (property: PropertyMeta) => boolean;
}

/**
 * State behind the "group by" (or board "column by") property picker.
 */
export function useGroupPropertyPicker(
  properties: readonly PropertyMeta[],
  mode: GroupingMode = "group"
): GroupPropertyPickerState {
  const { property, setConfig, clearConfig } = useGroupingParams(mode);

  const groupableProperties = useMemo(
    () => getGroupableProperties(properties),
    [properties]
  );

  const selectGroup = useCallback(
    (prop: PropertyMeta) => {
      const config = createGroupConfig(prop);
      if (!config) {
        return false;
      }
      setConfig(config);
      return true;
    },
    [setConfig]
  );

  return {
    clearGroup: clearConfig,
    groupableProperties,
    property,
    selectGroup,
  };
}
