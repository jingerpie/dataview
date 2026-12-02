"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  ButtonGroup,
  ButtonGroupText,
} from "@sparkyidea/ui/components/button-group";
import { Kbd } from "@sparkyidea/ui/components/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@sparkyidea/ui/components/tooltip";
import type { Table } from "@tanstack/react-table";
import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface DataActionBarSelectionProps<TData> {
  /**
   * Additional class names
   */
  className?: string;

  /**
   * Clear selection callback (for ListView or custom implementations)
   */
  onClearSelection?: () => void;

  /**
   * Selected count (for ListView or custom implementations)
   */
  selectedCount?: number;
  /**
   * TanStack Table instance (for TableView)
   * Optional - if not provided, use selectedCount and onClearSelection
   */
  table?: Table<TData>;
}

/**
 * DataActionBarSelection - Shows selection count with clear button
 * Works with both TanStack Table and custom selection state
 */
export function DataActionBarSelection<TData>({
  className,
  table,
  selectedCount: selectedCountProp,
  onClearSelection,
}: DataActionBarSelectionProps<TData>) {
  const labels = useDataViewLabels();
  const selectedCount = table
    ? table.getFilteredSelectedRowModel().rows.length
    : (selectedCountProp ?? 0);

  const handleClearSelection = useCallback(() => {
    if (table) {
      table.toggleAllRowsSelected(false);
    } else if (onClearSelection) {
      onClearSelection();
    }
  }, [table, onClearSelection]);

  return (
    <ButtonGroup className={cn(className)}>
      <ButtonGroupText className="h-7 whitespace-nowrap">
        {labels.selectedCount(selectedCount)}
      </ButtonGroupText>
      <Tooltip>
        <TooltipTrigger
          data-slot="dataview-action-bar-clear"
          render={
            <Button
              aria-label={labels.clearSelection}
              onClick={handleClearSelection}
              size="icon-sm"
              variant="outline"
            />
          }
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            tabler="IconX"
          />
        </TooltipTrigger>
        <TooltipContent className="flex items-center gap-2" sideOffset={10}>
          {labels.clearSelection}
          <Kbd>Esc</Kbd>
        </TooltipContent>
      </Tooltip>
    </ButtonGroup>
  );
}
