/**
 * Navigation model of the view settings menu: a main menu, top-level
 * sections, and property/show-as sub-pages under "column" and "group".
 */

/** Sections with property / show-as sub-pages. */
export type SettingsParentSection = "column" | "group";

/** Sub-page inside a parent section (null = the section's own page). */
export type SettingsSubSection = "property" | "showAs" | null;

/** Page shown in the settings menu (null = main menu). */
export type SettingsSection =
  | "visibility"
  | "filter"
  | "sort"
  | "column"
  | "column-property"
  | "column-showAs"
  | "group"
  | "group-property"
  | "group-showAs"
  | "color"
  | null;

/** Page for a sub-section of `parent`. */
export function toSettingsSection(
  parent: SettingsParentSection,
  subSection: SettingsSubSection
): SettingsSection {
  if (subSection === "property") {
    return parent === "column" ? "column-property" : "group-property";
  }
  if (subSection === "showAs") {
    return parent === "column" ? "column-showAs" : "group-showAs";
  }
  return parent;
}

/** Sub-section of `parent` the page shows, or null when it shows another page. */
export function getSettingsSubSection(
  section: SettingsSection,
  parent: SettingsParentSection
): SettingsSubSection {
  if (section === toSettingsSection(parent, "property")) {
    return "property";
  }
  if (section === toSettingsSection(parent, "showAs")) {
    return "showAs";
  }
  return null;
}

/** Page the back button leads to: the parent section for sub-pages, else the main menu. */
export function getSettingsBackTarget(
  section: SettingsSection
): SettingsSection {
  if (getSettingsSubSection(section, "column") !== null) {
    return "column";
  }
  if (getSettingsSubSection(section, "group") !== null) {
    return "group";
  }
  return null;
}
