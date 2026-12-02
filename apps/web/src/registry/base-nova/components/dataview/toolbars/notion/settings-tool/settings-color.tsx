"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";

interface SettingsColorProps {
  /** Additional class names */
  className?: string;
}

/**
 * Conditional color section for settings panel.
 *
 * TODO: Implement conditional coloring rules
 */
function SettingsColor({ className }: SettingsColorProps) {
  const labels = useDataViewLabels();

  return (
    <div
      className={cn("p-3 text-muted-foreground text-sm", className)}
      data-slot="dataview-settings-color"
    >
      {labels.colorSettingsComingSoon}
    </div>
  );
}

export { SettingsColor, type SettingsColorProps };
