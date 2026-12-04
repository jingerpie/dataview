import {
  addDays,
  addMonths,
  addWeeks,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import {
  formatDateForDisplay,
  parseDate,
  toDateOnlyString,
} from "./date-picker-utils";
import {
  getRelativeDateRange,
  type RelativeToTodayValue,
} from "./relative-date";

/**
 * Pure helpers behind the date filter inputs (single date, range, relative).
 */

/** Quick picks offered by the single date picker. */
export const DATE_PRESETS = [
  "today",
  "tomorrow",
  "yesterday",
  "one_week_ago",
  "one_week_from_now",
  "one_month_ago",
  "one_month_from_now",
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number];

/** Date range value as positional array: [from, to] (YYYY-MM-DD or null). */
export type DateRangeValue = [string | null, string | null];

/** Relative value used when a rule has none yet. */
export const DEFAULT_RELATIVE_DATE_VALUE: RelativeToTodayValue = [
  "this",
  1,
  "week",
];

/** Date a preset stands for, relative to `now`. */
export function getDateFromPreset(preset: DatePreset, now = new Date()): Date {
  switch (preset) {
    case "today":
      return now;
    case "tomorrow":
      return addDays(now, 1);
    case "yesterday":
      return subDays(now, 1);
    case "one_week_ago":
      return subWeeks(now, 1);
    case "one_week_from_now":
      return addWeeks(now, 1);
    case "one_month_ago":
      return subMonths(now, 1);
    case "one_month_from_now":
      return addMonths(now, 1);
    default: {
      const unknownPreset: never = preset;
      throw new Error(`Unknown date preset: ${String(unknownPreset)}`);
    }
  }
}

/** First day of the date's month (calendar display month). */
export function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Outcome of committing typed date text. */
export type DateDraftResult =
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "valid"; date: Date; display: string; value: string };

/**
 * Parse typed date text (natural language via chrono). `display` is the
 * normalised input text, `value` the date-only string to store.
 */
export function resolveDateDraft(draft: string | null): DateDraftResult {
  if (!draft) {
    return { status: "empty" };
  }
  const date = parseDate(draft);
  if (!date) {
    return { status: "invalid" };
  }
  return {
    status: "valid",
    date,
    display: formatDateForDisplay(date),
    value: toDateOnlyString(date),
  };
}

/** Input text for an optional date. */
export function formatOptionalDate(date: Date | undefined): string {
  return date ? formatDateForDisplay(date) : "";
}

/** "From - To" trigger text, with "..." for an open end; null when both are empty. */
export function formatDateRangeLabel(
  from: Date | undefined,
  to: Date | undefined
): string | null {
  if (!(from || to)) {
    return null;
  }
  const fromText = from ? formatDateForDisplay(from) : "...";
  const toText = to ? formatDateForDisplay(to) : "...";
  return `${fromText} - ${toText}`;
}

/** Positive integer typed into the relative count input, or null. */
export function parseRelativeCount(text: string): number | null {
  const count = Number.parseInt(text, 10);
  return count >= 1 ? count : null;
}

/** Concrete range a relative value covers today; a zero-length range if unknown. */
export function getRelativeDateDisplayRange(
  value: RelativeToTodayValue,
  now = new Date()
): { start: Date; end: Date } {
  const [direction, count, unit] = value;
  return (
    getRelativeDateRange(now, direction, count, unit) ?? {
      start: now,
      end: now,
    }
  );
}
