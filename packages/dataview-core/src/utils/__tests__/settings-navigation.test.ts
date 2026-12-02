import { describe, expect, it } from "vitest";
import {
  getSettingsBackTarget,
  getSettingsSubSection,
  toSettingsSection,
} from "../settings-navigation";

describe("settings navigation", () => {
  it("maps sub-sections to pages and back", () => {
    expect(toSettingsSection("column", "property")).toBe("column-property");
    expect(toSettingsSection("group", "showAs")).toBe("group-showAs");
    expect(toSettingsSection("group", null)).toBe("group");
    expect(getSettingsSubSection("group-showAs", "group")).toBe("showAs");
    expect(getSettingsSubSection("group-showAs", "column")).toBeNull();
    expect(getSettingsSubSection("filter", "group")).toBeNull();
  });

  it("goes back to the parent section, else the main menu", () => {
    expect(getSettingsBackTarget("column-showAs")).toBe("column");
    expect(getSettingsBackTarget("group-property")).toBe("group");
    expect(getSettingsBackTarget("group")).toBeNull();
    expect(getSettingsBackTarget("visibility")).toBeNull();
  });
});
