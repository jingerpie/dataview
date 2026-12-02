"use client";

import {
  DEFAULT_RELATIVE_DATE_VALUE,
  parseRelativeCount,
  type RelativeDirection,
  type RelativeToTodayValue,
  type RelativeUnit,
} from "@jingerpie/dataview-core";
import { useState } from "react";

export interface RelativeDateInputOptions {
  /** Called with the new [direction, count, unit] value */
  onChange: (value: RelativeToTodayValue) => void;
  /** Current value; defaults to "this week" */
  value: RelativeToTodayValue | undefined;
}

export interface RelativeDateInputState {
  /** Count input text: the typed draft, else the current count */
  countInput: string | number;
  /** Direction: past / this / next */
  direction: RelativeDirection;
  /** Drop the typed count text (on blur) */
  resetCountDraft: () => void;
  /** Update the typed count; counts >= 1 apply immediately */
  setCountText: (text: string) => void;
  /** Set the direction (null is ignored) */
  setDirection: (direction: RelativeDirection | null) => void;
  /** Set the unit (null is ignored) */
  setUnit: (unit: RelativeUnit | null) => void;
  /** Whether a count applies (past/next; not "this") */
  showCount: boolean;
  /** Unit: day / week / month / year */
  unit: RelativeUnit;
}

/**
 * State behind a relative-date filter input ([direction, count, unit]).
 * Typed count text stays local until blur, so filter-state updates can't
 * reset it mid-typing.
 */
export function useRelativeDateInput({
  value,
  onChange,
}: RelativeDateInputOptions): RelativeDateInputState {
  const [direction, count, unit] = value ?? DEFAULT_RELATIVE_DATE_VALUE;
  const [countDraft, setCountDraft] = useState<string | null>(null);

  return {
    countInput: countDraft ?? count,
    direction,
    resetCountDraft: () => setCountDraft(null),
    setCountText: (text) => {
      setCountDraft(text);
      const nextCount = parseRelativeCount(text);
      if (nextCount !== null) {
        onChange([direction, nextCount, unit]);
      }
    },
    setDirection: (next) => {
      if (next) {
        onChange([next, count, unit]);
      }
    },
    setUnit: (next) => {
      if (next) {
        onChange([direction, count, next]);
      }
    },
    showCount: direction !== "this",
    unit,
  };
}
