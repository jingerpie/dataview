"use client";

import type { WhereRule } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useSimpleFilterActions,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@sparkyidea/ui/components/dropdown-menu";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SimpleFilterActionsProps {
  /** Additional class names */
  className?: string;
  /** Additional callback after adding to advanced filter */
  onAddToAdvanced?: () => void;
  /** Additional callback after removing filter */
  onRemove?: () => void;
  /** The filter rule (required for internal handling) */
  rule: WhereRule;
}

/**
 * Actions menu for simple filter chips.
 *
 * Handles internally:
 * - Delete: Removes this rule from filter array
 * - Add to advanced: Moves rule to advanced filter group, opens builder
 *
 * Optional callbacks are for additional actions after defaults.
 */
export function SimpleFilterActions({
  rule,
  onRemove,
  onAddToAdvanced,
  className,
}: SimpleFilterActionsProps) {
  const labels = useDataViewLabels();
  const { addToAdvanced, remove } = useSimpleFilterActions(rule, {
    onAddToAdvanced,
    onRemove,
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="dataview-filter-actions"
        render={<Button className={cn("size-6", className)} variant="ghost" />}
      >
        <IconPlaceholder
          hugeicons="MoreHorizontalIcon"
          lucide="EllipsisIcon"
          phosphor="DotsThreeIcon"
          remixicon="RiMoreLine"
          tabler="IconDots"
        />
        <span className="sr-only">{labels.actions}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-auto" side="bottom">
        <DropdownMenuItem onClick={remove} variant="destructive">
          <IconPlaceholder
            hugeicons="Delete01Icon"
            lucide="TrashIcon"
            phosphor="TrashSimpleIcon"
            remixicon="RiDeleteBin2Line"
            tabler="IconTrash"
          />
          {labels.deleteFilter}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={addToAdvanced}>
          <IconPlaceholder
            hugeicons="FilterHorizontalIcon"
            lucide="ListFilterIcon"
            phosphor="FunnelSimpleIcon"
            remixicon="RiFilter3Line"
            tabler="IconFilter2"
          />
          {labels.addToAdvancedFilter}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export type { SimpleFilterActionsProps };
