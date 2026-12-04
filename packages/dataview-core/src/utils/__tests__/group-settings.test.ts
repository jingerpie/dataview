import { describe, expect, it } from "vitest";
import type { GroupByConfig } from "../../types/group.type";
import {
  applyGroupShowAs,
  createGroupConfig,
  getGroupShowAsValue,
  getGroupShowAsValues,
} from "../group-settings";

describe("getGroupShowAsValues", () => {
  it("lists values for types with show-as, null otherwise", () => {
    expect(getGroupShowAsValues("status")).toEqual(["option", "group"]);
    expect(getGroupShowAsValues("number")).toEqual(["1", "10", "100", "1000"]);
    expect(getGroupShowAsValues("select")).toBeNull();
    expect(getGroupShowAsValues(null)).toBeNull();
  });
});

describe("getGroupShowAsValue", () => {
  it("reads the current value with defaults", () => {
    expect(
      getGroupShowAsValue({ propertyType: "text", propertyId: "name" })
    ).toBe("exact");
    expect(
      getGroupShowAsValue({ propertyType: "number", propertyId: "price" })
    ).toBe("100");
    expect(
      getGroupShowAsValue({
        propertyType: "date",
        propertyId: "due",
        showAs: "week",
      })
    ).toBe("week");
    expect(
      getGroupShowAsValue({ propertyType: "select", propertyId: "tag" })
    ).toBeNull();
    expect(getGroupShowAsValue(null)).toBeNull();
  });
});

describe("applyGroupShowAs", () => {
  it("sets showAs and keeps other fields", () => {
    const config: GroupByConfig = {
      propertyType: "date",
      propertyId: "due",
      showAs: "day",
      startWeekOn: "monday",
    };
    expect(applyGroupShowAs(config, "month")).toEqual({
      ...config,
      showAs: "month",
    });
  });

  it("sets the number step, defaulting the range", () => {
    expect(
      applyGroupShowAs({ propertyType: "number", propertyId: "price" }, "10")
    ).toEqual({
      propertyType: "number",
      propertyId: "price",
      numberRange: { range: [0, 1000], step: 10 },
    });
  });

  it("rejects foreign values and types without show-as", () => {
    expect(
      applyGroupShowAs({ propertyType: "status", propertyId: "s" }, "week")
    ).toBeNull();
    expect(
      applyGroupShowAs({ propertyType: "checkbox", propertyId: "c" }, "x")
    ).toBeNull();
  });
});

describe("createGroupConfig", () => {
  it("builds the default config per property type", () => {
    expect(createGroupConfig({ id: "s", type: "status" })).toEqual({
      propertyType: "status",
      propertyId: "s",
      showAs: "option",
    });
    expect(createGroupConfig({ id: "e", type: "email" })).toEqual({
      propertyType: "text",
      propertyId: "e",
      showAs: "exact",
    });
    expect(createGroupConfig({ id: "n", type: "number" })).toEqual({
      propertyType: "number",
      propertyId: "n",
    });
    expect(createGroupConfig({ id: "f", type: "formula" })).toBeNull();
  });
});
