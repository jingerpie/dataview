"use client";

import {
  type DatePreset,
  formatOptionalDate,
  getDateFromPreset,
  getMonthStart,
  parseValue,
  resolveDateDraft,
  toDateOnlyString,
} from "@jingerpie/dataview-core";
import { useEffect, useState } from "react";

export interface SingleDateInputOptions {
  /** Called with the new value: a date-only string, or "" when cleared */
  onChange: (value: string) => void;
  /** Current value (ISO string or timestamp) */
  value: string | number | undefined;
}

export interface SingleDateInputState {
  /** Clear the value */
  clear: () => void;
  /** Commit the typed text (on blur / Enter); invalid text marks the input invalid */
  commitDraft: () => void;
  /** Parsed current value */
  dateValue: Date | undefined;
  /** Month the calendar shows */
  displayMonth: Date;
  /** Typed text, or null when not typing */
  draft: string | null;
  /**
   * Input text when not showing a preset: the draft, else the formatted
   * value. While `isPresetMode`, show the preset's label instead.
   */
  inputText: string;
  /** Whether the "custom date" option is checked (typing a custom date) */
  isCustom: boolean;
  /** A preset is selected and the input shows its label (read-only) */
  isPresetMode: boolean;
  /** Whether the typed text parsed (false after a failed commit) */
  isValid: boolean;
  /** Selected preset, or null */
  preset: DatePreset | null;
  /** Select a calendar day (undefined clears the value) */
  selectDate: (date: Date | undefined) => void;
  /** Select a preset, or "custom" to start typing */
  selectPreset: (preset: DatePreset | "custom") => void;
  /** Change the calendar month */
  setDisplayMonth: (month: Date) => void;
  /** Update the typed text */
  setDraft: (text: string) => void;
}

/**
 * State behind a single-date filter input: typed text (natural language),
 * quick-pick presets, and the calendar month.
 */
export function useSingleDateInput({
  value,
  onChange,
}: SingleDateInputOptions): SingleDateInputState {
  const [preset, setPreset] = useState<DatePreset | null>(null);
  const [draft, setDraftState] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(true);
  const [displayMonth, setDisplayMonth] = useState<Date>(() => new Date());
  const dateValue = parseValue(value);

  // Follow the value when it changes externally
  useEffect(() => {
    if (dateValue) {
      setDisplayMonth(getMonthStart(dateValue));
    }
  }, [dateValue]);

  const reset = (nextDraft: string | null) => {
    setPreset(null);
    setDraftState(nextDraft);
    setIsValid(true);
  };

  const commit = (date: Date) => {
    setDisplayMonth(getMonthStart(date));
    onChange(toDateOnlyString(date));
  };

  const selectPreset = (selected: DatePreset | "custom") => {
    if (selected === "custom") {
      reset("");
      return;
    }
    reset(null);
    setPreset(selected);
    commit(getDateFromPreset(selected));
  };

  const commitDraft = () => {
    const result = resolveDateDraft(draft);
    if (result.status === "empty") {
      return;
    }
    if (result.status === "invalid") {
      setIsValid(false);
      return;
    }
    setDraftState(result.display);
    setIsValid(true);
    commit(result.date);
  };

  const selectDate = (date: Date | undefined) => {
    reset(null);
    if (date) {
      commit(date);
      return;
    }
    onChange("");
  };

  return {
    clear: () => {
      reset(null);
      onChange("");
    },
    commitDraft,
    dateValue,
    displayMonth,
    draft,
    inputText: draft ?? formatOptionalDate(dateValue),
    isCustom: preset === null && draft !== null,
    isPresetMode: preset !== null && draft === null,
    isValid,
    preset,
    selectDate,
    selectPreset,
    setDisplayMonth,
    setDraft: (text) => reset(text),
  };
}
