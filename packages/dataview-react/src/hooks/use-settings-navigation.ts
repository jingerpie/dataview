"use client";

import {
  getSettingsBackTarget,
  getSettingsSubSection,
  type SettingsSection,
  type SettingsSubSection,
  toSettingsSection,
} from "@jingerpie/dataview-core";
import { useState } from "react";

export interface SettingsNavigationState {
  /** Go to the parent page (sub-page → section, section → main menu) */
  back: () => void;
  /** Sub-page shown inside the column section */
  columnSubSection: SettingsSubSection;
  /** Go to a page (null = main menu) */
  goTo: (section: SettingsSection) => void;
  /** Go to a column sub-page (null = the column section itself) */
  goToColumnSubSection: (subSection: SettingsSubSection) => void;
  /** Go to a group sub-page (null = the group section itself) */
  goToGroupSubSection: (subSection: SettingsSubSection) => void;
  /** Sub-page shown inside the group section */
  groupSubSection: SettingsSubSection;
  /** Whether the settings popover is open */
  open: boolean;
  /** Current page (null = main menu) */
  section: SettingsSection;
  /** Open or close the popover; opening starts at the main menu */
  setOpen: (open: boolean) => void;
}

/**
 * Open state and page navigation of a view settings menu.
 */
export function useSettingsNavigation(): SettingsNavigationState {
  const [open, setOpenState] = useState(false);
  const [section, setSection] = useState<SettingsSection>(null);

  return {
    back: () => setSection(getSettingsBackTarget(section)),
    columnSubSection: getSettingsSubSection(section, "column"),
    groupSubSection: getSettingsSubSection(section, "group"),
    goTo: setSection,
    goToColumnSubSection: (sub) => setSection(toSettingsSection("column", sub)),
    goToGroupSubSection: (sub) => setSection(toSettingsSection("group", sub)),
    open,
    section,
    setOpen: (isOpen) => {
      if (isOpen) {
        setSection(null);
      }
      setOpenState(isOpen);
    },
  };
}
