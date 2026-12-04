import { describe, expect, it } from "vitest";
import {
  DATE_PRESETS,
  formatDateRangeLabel,
  getDateFromPreset,
  getMonthStart,
  getRelativeDateDisplayRange,
  parseRelativeCount,
  resolveDateDraft,
} from "../date-input";

const now = new Date(2026, 0, 28, 10, 30);

describe("getDateFromPreset", () => {
  it("resolves every preset relative to now", () => {
    const results = DATE_PRESETS.map((preset) =>
      getDateFromPreset(preset, now).toDateString()
    );
    expect(results).toEqual(
      [
        new Date(2026, 0, 28),
        new Date(2026, 0, 29),
        new Date(2026, 0, 27),
        new Date(2026, 0, 21),
        new Date(2026, 1, 4),
        new Date(2025, 11, 28),
        new Date(2026, 1, 28),
      ].map((d) => d.toDateString())
    );
  });
});

describe("getMonthStart", () => {
  it("returns the first of the month", () => {
    expect(getMonthStart(now)).toEqual(new Date(2026, 0, 1));
  });
});

describe("resolveDateDraft", () => {
  it("reports empty and invalid text", () => {
    expect(resolveDateDraft(null)).toEqual({ status: "empty" });
    expect(resolveDateDraft("")).toEqual({ status: "empty" });
    expect(resolveDateDraft("not a date at all")).toEqual({
      status: "invalid",
    });
  });

  it("normalises a parsed date", () => {
    const result = resolveDateDraft("March 5, 2026");
    expect(result).toMatchObject({
      status: "valid",
      display: "March 5, 2026",
      value: "2026-03-05",
    });
  });
});

describe("formatDateRangeLabel", () => {
  it("joins both ends with ... for an open end", () => {
    const from = new Date(2026, 0, 1);
    expect(formatDateRangeLabel(from, undefined)).toBe("January 1, 2026 - ...");
    expect(formatDateRangeLabel(undefined, undefined)).toBeNull();
  });
});

describe("parseRelativeCount", () => {
  it("accepts integers >= 1 only", () => {
    expect(parseRelativeCount("3")).toBe(3);
    expect(parseRelativeCount("0")).toBeNull();
    expect(parseRelativeCount("")).toBeNull();
  });
});

describe("getRelativeDateDisplayRange", () => {
  it("returns the calendar range of 'this month'", () => {
    const range = getRelativeDateDisplayRange(["this", 1, "month"], now);
    expect(range.start).toEqual(new Date(2026, 0, 1));
    expect(range.end.getDate()).toBe(31);
  });
});
