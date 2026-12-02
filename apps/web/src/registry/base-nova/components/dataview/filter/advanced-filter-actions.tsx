"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@sparkyidea/ui/components/dropdown-menu";
import { CopyIcon, MoreHorizontalIcon, Repeat2, TrashIcon } from "lucide-react";

interface AdvancedFilterActionsProps {
  /** Additional class names */
  className?: string;
  /** Callback to duplicate this item */
  onDuplicate: () => void;
  /** Callback to remove this item */
  onRemove: () => void;
  /** Callback to unwrap this group (shows "Unwrap group" if provided) */
  onUnwrap?: () => void;
  /** Callback to wrap this item in a group (shows "Wrap in group" if provided) */
  onWrapInGroup?: () => void;
}

/**
 * Unified actions menu for filter rules and groups.
 * Shows Remove, Duplicate, and optionally Wrap/Unwrap actions.
 */
export function AdvancedFilterActions({
  onRemove,
  onDuplicate,
  onWrapInGroup,
  onUnwrap,
  className,
}: AdvancedFilterActionsProps) {
  const labels = useDataViewLabels();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-slot="dataview-advanced-filter-actions"
        render={<Button className={className} size="icon" variant="ghost" />}
      >
        <MoreHorizontalIcon className="size-4" />
        <span className="sr-only">{labels.actions}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuItem onClick={onRemove} variant="destructive">
          <TrashIcon className="size-4" />
          <span>{labels.remove}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDuplicate}>
          <CopyIcon className="size-4" />
          <span>{labels.duplicate}</span>
        </DropdownMenuItem>

        {onUnwrap && (
          <DropdownMenuItem onClick={onUnwrap}>
            <Repeat2 className="size-4" />
            <span>{labels.unwrapGroup}</span>
          </DropdownMenuItem>
        )}

        {onWrapInGroup && (
          <DropdownMenuItem onClick={onWrapInGroup}>
            <Repeat2 className="size-4" />
            <div className="flex flex-col">
              <span>{labels.wrapInGroup}</span>
              <span className="text-muted-foreground text-xs">
                {labels.wrapInGroupDescription}
              </span>
            </div>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export type { AdvancedFilterActionsProps };
