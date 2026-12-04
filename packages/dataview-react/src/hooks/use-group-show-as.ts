"use client";

import {
  applyGroupShowAs,
  getGroupShowAsValue,
  getGroupShowAsValues,
} from "@jingerpie/dataview-core";
import { useCallback } from "react";
import { type GroupingMode, useGroupingParams } from "./use-grouping-params";

export interface GroupShowAsState {
  /** Current show-as value, or null */
  currentValue: string | null;
  /** Apply a show-as value; returns whether it was applied */
  setShowAs: (value: string) => boolean;
  /**
   * Show-as values for the current group type, in display order, or null
   * when the type has none. Number groups use the bucket step ("1", "10", …).
   */
  values: readonly string[] | null;
}

/**
 * "Show as" options of the current group (or board column) config.
 * Values are keys; resolve their labels in the UI.
 */
export function useGroupShowAs(mode: GroupingMode = "group"): GroupShowAsState {
  const { config, type, setConfig } = useGroupingParams(mode);

  const setShowAs = useCallback(
    (value: string) => {
      const next = config ? applyGroupShowAs(config, value) : null;
      if (!next) {
        return false;
      }
      setConfig(next);
      return true;
    },
    [config, setConfig]
  );

  return {
    currentValue: getGroupShowAsValue(config),
    setShowAs,
    values: getGroupShowAsValues(type),
  };
}
