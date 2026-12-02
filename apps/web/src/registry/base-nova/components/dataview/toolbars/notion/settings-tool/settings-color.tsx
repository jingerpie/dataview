"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";

/**
 * Conditional color section for settings panel.
 *
 * TODO: Implement conditional coloring rules
 */
function SettingsColor() {
  const labels = useDataViewLabels();

  return (
    <div className="p-3 text-muted-foreground text-sm">
      {labels.colorSettingsComingSoon}
    </div>
  );
}

export { SettingsColor };
