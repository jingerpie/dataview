import { describe, expect, it } from "vitest";
import type { PropertyMeta } from "../../types/property.type";
import {
  getNumberScale,
  parseScaledInput,
  parseTextFilterInput,
  toScaledDisplayValue,
  toTextFilterDisplayValue,
} from "../text-filter-value";

const text: PropertyMeta = { id: "name", type: "text" };
const cents: PropertyMeta = {
  id: "price",
  type: "number",
  config: { scale: 100 },
};

describe("getNumberScale", () => {
  it("reads number scale, 1 otherwise", () => {
    expect(getNumberScale(cents)).toBe(100);
    expect(getNumberScale({ id: "n", type: "number" })).toBe(1);
    expect(getNumberScale(text)).toBe(1);
  });
});

describe("scaled values", () => {
  it("formats stored values for display", () => {
    expect(toScaledDisplayValue(1299, 100)).toBe("12.99");
    expect(toScaledDisplayValue(7, 1)).toBe("7");
    expect(toScaledDisplayValue(undefined, 100)).toBe("");
  });

  it("parses input into stored values", () => {
    expect(parseScaledInput("12.99", 100)).toEqual({ value: 1299 });
    expect(parseScaledInput("3", 1)).toEqual({ value: 3 });
    expect(parseScaledInput("", 100)).toEqual({ value: undefined });
    expect(parseScaledInput("abc", 1)).toBeNull();
  });
});

describe("text filter values", () => {
  it("shows text values as-is and number values scaled", () => {
    expect(toTextFilterDisplayValue(text, "abc")).toBe("abc");
    expect(toTextFilterDisplayValue(text, undefined)).toBe("");
    expect(toTextFilterDisplayValue(cents, 250)).toBe("2.5");
  });

  it("clears on empty text and scales number input", () => {
    expect(parseTextFilterInput(text, "")).toEqual({ value: undefined });
    expect(parseTextFilterInput(text, "abc")).toEqual({ value: "abc" });
    expect(parseTextFilterInput(cents, "2.5")).toEqual({ value: 250 });
  });
});
