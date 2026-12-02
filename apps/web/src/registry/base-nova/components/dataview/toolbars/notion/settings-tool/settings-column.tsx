"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useColumnParams, useDataViewLabels } from "@jingerpie/dataview-react";
import { GroupEditor } from "@/registry/base-nova/components/dataview/group/group-editor";
import { GroupPicker } from "@/registry/base-nova/components/dataview/group/group-picker";
import { GroupShowAsPicker } from "@/registry/base-nova/components/dataview/group/group-show-as-picker";

type SubSection = "property" | "showAs" | null;

interface SettingsColumnProps {
  /** Additional class names, forwarded to the section's root component */
  className?: string;
  /** Callback when navigating to property picker (to update parent header) */
  onSubSectionChange?: (section: SubSection) => void;
  /** Available properties for grouping */
  properties?: readonly PropertyMeta[];
  /** Current sub-section (controlled by parent) */
  subSection?: SubSection;
}

/**
 * Column section for settings panel (board view only).
 *
 * Uses the same composable components as SettingsGroup but with mode="column":
 * - GroupEditor: main settings (column by, show as, sort, hide empty)
 * - GroupPicker: property picker for selecting column property
 * - GroupShowAsPicker: show-as option picker
 *
 * If no column is set, shows GroupPicker directly.
 * If column is set, shows GroupEditor with all settings.
 */
function SettingsColumn({
  className,
  onSubSectionChange,
  properties = [],
  subSection = null,
}: SettingsColumnProps) {
  const { hasColumn } = useColumnParams();
  const labels = useDataViewLabels();

  // Render property picker sub-section
  if (subSection === "property") {
    return (
      <GroupPicker
        className={className}
        mode="column"
        onSetGroup={() => onSubSectionChange?.(null)}
        properties={properties}
      />
    );
  }

  // Render show-as picker sub-section
  if (subSection === "showAs") {
    return (
      <GroupShowAsPicker
        className={className}
        mode="column"
        onSetShowAs={() => onSubSectionChange?.(null)}
      />
    );
  }

  // If no column is set, show picker directly
  if (!hasColumn) {
    return (
      <GroupPicker
        className={className}
        mode="column"
        properties={properties}
      />
    );
  }

  // Main settings view (when column is set)
  return (
    <GroupEditor
      className={className}
      label={labels.columnBy}
      mode="column"
      onGroupByClick={() => onSubSectionChange?.("property")}
      onShowAsClick={() => onSubSectionChange?.("showAs")}
      properties={properties}
    />
  );
}

export { SettingsColumn, type SettingsColumnProps };
