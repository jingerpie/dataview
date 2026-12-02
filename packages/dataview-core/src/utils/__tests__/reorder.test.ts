import { describe, expect, it } from "vitest";
import { moveItem, reorderByKey } from "../reorder";

const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
const key = (item: { id: string }) => item.id;

describe("moveItem", () => {
  it("moves forward and backward without mutating", () => {
    const list = ["a", "b", "c", "d"];
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(list, 3, 1)).toEqual(["a", "d", "b", "c"]);
    expect(list).toEqual(["a", "b", "c", "d"]);
  });
});

describe("reorderByKey", () => {
  it("moves the active item to the over item's position", () => {
    expect(reorderByKey(items, key, "a", "c")?.map(key)).toEqual([
      "b",
      "c",
      "a",
    ]);
    expect(reorderByKey(items, key, "c", "a")?.map(key)).toEqual([
      "c",
      "a",
      "b",
    ]);
  });

  it("returns null when nothing moves", () => {
    expect(reorderByKey(items, key, "a", "a")).toBeNull();
    expect(reorderByKey(items, key, "a", "zz")).toBeNull();
  });
});
