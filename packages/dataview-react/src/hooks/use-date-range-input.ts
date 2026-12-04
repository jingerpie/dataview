"use client";

import {
  type DateRangeValue,
  formatOptionalDate,
  parseValue,
  resolveDateDraft,
  toDateOnlyString,
} from "@jingerpie/dataview-core";
import { useState } from "react";

export interface DateRangeInputOptions {
  /** Called with the new [from, to] value */
  onChange: (value: DateRangeValue) => void;
  /** Current [from, to] value */
  value: DateRangeValue | undefined;
}

export interface DateDraftField {
  /** Commit the typed text (on blur / Enter); invalid text marks the field invalid */
  commit: () => void;
  /** Parsed current value */
  date: Date | undefined;
  /** Input text: the typed draft, else the formatted value */
  inputText: string;
  /** Whether the typed text parsed (false after a failed commit) */
  isValid: boolean;
  /** Update the typed text */
  setDraft: (text: string) => void;
}

export interface DateRangeInputState {
  /** The start date input */
  from: DateDraftField;
  /** Select a range on the calendar (clears typed text) */
  selectRange: (range: { from?: Date; to?: Date } | undefined) => void;
  /** The end date input */
  to: DateDraftField;
}

interface DraftState {
  draft: string | null;
  isValid: boolean;
}

const CLEAN_DRAFT: DraftState = { draft: null, isValid: true };

function useDateDraftField(
  date: Date | undefined,
  onCommit: (value: string) => void
): DateDraftField & { reset: () => void } {
  const [state, setState] = useState<DraftState>(CLEAN_DRAFT);

  const commit = () => {
    const result = resolveDateDraft(state.draft);
    if (result.status === "empty") {
      return;
    }
    if (result.status === "invalid") {
      setState({ draft: state.draft, isValid: false });
      return;
    }
    setState({ draft: result.display, isValid: true });
    onCommit(result.value);
  };

  return {
    commit,
    date,
    inputText: state.draft ?? formatOptionalDate(date),
    isValid: state.isValid,
    reset: () => setState(CLEAN_DRAFT),
    setDraft: (text) => setState({ draft: text, isValid: true }),
  };
}

/**
 * State behind a date-range filter input: two typed fields (natural
 * language) and a range calendar.
 */
export function useDateRangeInput({
  value,
  onChange,
}: DateRangeInputOptions): DateRangeInputState {
  const fromValue = value?.[0] ?? null;
  const toValue = value?.[1] ?? null;
  const { reset: resetFrom, ...from } = useDateDraftField(
    parseValue(fromValue ?? undefined),
    (next) => onChange([next, toValue])
  );
  const { reset: resetTo, ...to } = useDateDraftField(
    parseValue(toValue ?? undefined),
    (next) => onChange([fromValue, next])
  );

  const selectRange = (range: { from?: Date; to?: Date } | undefined) => {
    resetFrom();
    resetTo();
    onChange([
      range?.from ? toDateOnlyString(range.from) : null,
      range?.to ? toDateOnlyString(range.to) : null,
    ]);
  };

  return { from, selectRange, to };
}
