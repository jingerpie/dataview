import { describe, expect, it } from "vitest";
import type { PropertyMeta } from "../../types/property.type";
import {
  getFilterableProperties,
  getFirstFilterableProperty,
  getGroupableProperties,
  getSortableProperties,
} from "../property-options";

const properties: PropertyMeta[] = [
  { id: "total", type: "formula" },
  { id: "status", name: "Status", type: "status" },
  { id: "action", type: "button" },
  { id: "files", name: "Attachments", type: "filesMedia" },
  { id: "name", name: "Name", type: "text" },
  { id: "secret", name: "Secret", type: "text", enableFilter: false },
  { id: "price", type: "number", enableSort: false, enableGroup: false },
];

const ids = (list: PropertyMeta[]) => list.map((p) => p.id);

describe("getFilterableProperties", () => {
  it("drops formula, button and opted-out properties, sorted by name", () => {
    expect(ids(getFilterableProperties(properties))).toEqual([
      "files",
      "name",
      "price",
      "status",
    ]);
  });

  it("excludes the given ids", () => {
    expect(ids(getFilterableProperties(properties, ["name", "price"]))).toEqual(
      ["files", "status"]
    );
  });
});

describe("getSortableProperties", () => {
  it("honours enableSort", () => {
    expect(ids(getSortableProperties(properties))).toEqual([
      "files",
      "name",
      "secret",
      "status",
    ]);
  });
});

describe("getGroupableProperties", () => {
  it("also drops filesMedia and enableGroup: false", () => {
    expect(ids(getGroupableProperties(properties))).toEqual([
      "name",
      "secret",
      "status",
    ]);
  });
});

describe("getFirstFilterableProperty", () => {
  it("returns the first filterable property in schema order", () => {
    expect(getFirstFilterableProperty(properties)?.id).toBe("status");
  });

  it("returns undefined when none qualifies", () => {
    expect(
      getFirstFilterableProperty([{ id: "total", type: "formula" }])
    ).toBeUndefined();
  });
});
