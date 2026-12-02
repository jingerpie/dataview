import { describe, expect, it } from "vitest";
import type {
  WhereExpression,
  WhereNode,
  WhereRule,
} from "../../types/filter.type";
import {
  getFilterGroupCapabilities,
  getRootFilterRules,
  getRootRulePropertyIds,
  isValuelessCondition,
  moveRuleToAdvancedFilter,
  replaceAdvancedFilter,
  replaceGroupItem,
  replaceRootRule,
} from "../filter-editing";

const name: WhereRule = { property: "name", condition: "iLike", value: "a" };
const price: WhereRule = { property: "price", condition: "gt", value: 5 };
const status: WhereRule = { property: "status", condition: "eq", value: "x" };
const advanced: WhereExpression = { or: [status] };

describe("isValuelessCondition", () => {
  it("is true only for isEmpty / isNotEmpty", () => {
    expect(isValuelessCondition("isEmpty")).toBe(true);
    expect(isValuelessCondition("isNotEmpty")).toBe(true);
    expect(isValuelessCondition("eq")).toBe(false);
  });
});

describe("root rules", () => {
  const filter: WhereNode[] = [name, advanced, price];

  it("lists rules at the root only", () => {
    expect(getRootFilterRules(filter)).toEqual([name, price]);
    expect(getRootRulePropertyIds(filter)).toEqual(["name", "price"]);
    expect(getRootFilterRules(null)).toEqual([]);
  });

  it("replaces the rule on a property", () => {
    const updated = { ...price, value: 9 };
    expect(replaceRootRule(filter, "price", updated)).toEqual([
      name,
      advanced,
      updated,
    ]);
  });
});

describe("replaceAdvancedFilter", () => {
  it("replaces the advanced filter in place", () => {
    const next: WhereExpression = { and: [price] };
    expect(replaceAdvancedFilter([name, advanced], 1, next)).toEqual([
      name,
      next,
    ]);
  });

  it("removes it and returns null when nothing is left", () => {
    expect(replaceAdvancedFilter([name, advanced], 1, null)).toEqual([name]);
    expect(replaceAdvancedFilter([advanced], 0, null)).toBeNull();
  });

  it("starts a new filter without a current one", () => {
    expect(replaceAdvancedFilter(null, null, advanced)).toEqual([advanced]);
    expect(replaceAdvancedFilter(null, null, null)).toBeNull();
  });
});

describe("moveRuleToAdvancedFilter", () => {
  it("creates an AND group at the front when there is none", () => {
    expect(moveRuleToAdvancedFilter([name, price], price)).toEqual([
      { and: [price] },
      name,
    ]);
  });

  it("appends to the existing group, keeping its logic", () => {
    expect(moveRuleToAdvancedFilter([name, advanced, price], name)).toEqual([
      { or: [status, name] },
      price,
    ]);
  });
});

describe("replaceGroupItem", () => {
  it("keeps the group logic", () => {
    expect(replaceGroupItem({ or: [name, price] }, 1, status)).toEqual({
      or: [name, status],
    });
  });
});

describe("getFilterGroupCapabilities", () => {
  it("allows everything below the max level", () => {
    expect(getFilterGroupCapabilities({ and: [name] }, 0)).toEqual({
      canAddGroup: true,
      canUnwrap: true,
      canWrapGroup: true,
      canWrapItems: true,
      nextLevel: 1,
    });
  });

  it("blocks wrapping a group that holds nested groups", () => {
    const caps = getFilterGroupCapabilities({ and: [name, advanced] }, 1);
    expect(caps.canWrapGroup).toBe(false);
    expect(caps.canUnwrap).toBe(false);
    expect(caps.nextLevel).toBe(2);
  });

  it("stops nesting at level 2", () => {
    const caps = getFilterGroupCapabilities({ and: [name] }, 2);
    expect(caps.canAddGroup).toBe(false);
    expect(caps.canWrapItems).toBe(false);
    expect(caps.nextLevel).toBe(2);
  });
});
