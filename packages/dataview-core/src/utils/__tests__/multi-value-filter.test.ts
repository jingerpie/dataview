import { describe, expect, it } from "vitest";
import {
  filterOptionsBySearch,
  flattenStatusOptions,
  getGroupCheckState,
  getSelectOptions,
  getStatusGroups,
  resolveSelectedOptions,
  toggleValue,
  toggleValues,
} from "../multi-value-filter";

describe("toggleValue", () => {
  it("adds a missing value and removes a present one", () => {
    expect(toggleValue(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleValue(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("toggleValues", () => {
  it("adds a group without duplicates or removes it", () => {
    expect(toggleValues(["a", "b"], ["b", "c"], true)).toEqual(["a", "b", "c"]);
    expect(toggleValues(["a", "b", "c"], ["b", "c"], false)).toEqual(["a"]);
  });
});

describe("getGroupCheckState", () => {
  it("is false, indeterminate or true", () => {
    expect(getGroupCheckState(["a", "b"], [])).toBe(false);
    expect(getGroupCheckState(["a", "b"], ["a"])).toBe("indeterminate");
    expect(getGroupCheckState(["a", "b"], ["b", "a"])).toBe(true);
  });
});

describe("config readers", () => {
  const groups = [
    { name: "Todo", color: "gray" as const, options: ["Backlog", "Next"] },
    { name: "Done", color: "green" as const, options: ["Shipped"] },
  ];

  it("reads options and groups, empty for other configs", () => {
    expect(getSelectOptions({ options: [{ value: "x" }] })).toEqual([
      { value: "x" },
    ]);
    expect(getSelectOptions({ groups })).toEqual([]);
    expect(getStatusGroups({ groups })).toBe(groups);
    expect(getStatusGroups(undefined)).toEqual([]);
  });

  it("flattens status groups into options", () => {
    expect(flattenStatusOptions(groups).map((o) => [o.value, o.group])).toEqual(
      [
        ["Backlog", "Todo"],
        ["Next", "Todo"],
        ["Shipped", "Done"],
      ]
    );
  });
});

describe("option lookups", () => {
  const options = [
    { value: "red", name: "Crimson" },
    { value: "blue" },
    { value: "green", name: "Lime" },
  ];

  it("resolves selected options in selection order, skipping unknown", () => {
    expect(
      resolveSelectedOptions(["green", "nope", "red"], options).map(
        (o) => o.value
      )
    ).toEqual(["green", "red"]);
  });

  it("searches by name, falling back to value, case-insensitively", () => {
    expect(filterOptionsBySearch(options, "CRIM").map((o) => o.value)).toEqual([
      "red",
    ]);
    expect(filterOptionsBySearch(options, "blu").map((o) => o.value)).toEqual([
      "blue",
    ]);
    expect(filterOptionsBySearch(options, "")).toHaveLength(3);
  });
});
