"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface EmptyStateProps {
  className?: string;
}

/**
 * Empty state component
 * Shows when there's no data to display
 */
export function EmptyState({ className }: EmptyStateProps) {
  const labels = useDataViewLabels();

  return (
    <div
      className={cn(
        "flex min-h-[300px] flex-col items-center justify-center px-4 py-12 text-center",
        className
      )}
      data-slot="dataview-empty-state"
    >
      <div className="mb-4 rounded-full bg-muted p-3">
        <IconPlaceholder
          className="h-6 w-6 text-muted-foreground"
          hugeicons="SearchRemoveIcon"
          lucide="SearchXIcon"
          phosphor="MagnifyingGlassMinusIcon"
          remixicon="RiSearchLine"
          tabler="IconSearchOff"
        />
      </div>
      <h3 className="font-semibold text-lg">{labels.emptyTitle}</h3>
      {labels.emptyDescription && (
        <p className="mt-2 max-w-sm text-muted-foreground text-sm">
          {labels.emptyDescription}
        </p>
      )}
    </div>
  );
}
