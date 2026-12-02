"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@sparkyidea/ui/components/dropdown-menu";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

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
        <IconPlaceholder
          className="size-4"
          hugeicons="MoreHorizontalIcon"
          lucide="EllipsisIcon"
          phosphor="DotsThreeIcon"
          remixicon="RiMoreLine"
          tabler="IconDots"
        />
        <span className="sr-only">{labels.actions}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-auto">
        <DropdownMenuItem onClick={onRemove} variant="destructive">
          <IconPlaceholder
            className="size-4"
            hugeicons="Delete01Icon"
            lucide="TrashIcon"
            phosphor="TrashSimpleIcon"
            remixicon="RiDeleteBin2Line"
            tabler="IconTrash"
          />
          <span>{labels.remove}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onDuplicate}>
          <IconPlaceholder
            className="size-4"
            hugeicons="Copy01Icon"
            lucide="CopyIcon"
            phosphor="CopyIcon"
            remixicon="RiFileCopyLine"
            tabler="IconCopy"
          />
          <span>{labels.duplicate}</span>
        </DropdownMenuItem>

        {onUnwrap && (
          <DropdownMenuItem onClick={onUnwrap}>
            <IconPlaceholder
              className="size-4"
              hugeicons="RepeatIcon"
              lucide="Repeat2Icon"
              phosphor="RepeatIcon"
              remixicon="RiRepeatLine"
              tabler="IconRepeat"
            />
            <span>{labels.unwrapGroup}</span>
          </DropdownMenuItem>
        )}

        {onWrapInGroup && (
          <DropdownMenuItem onClick={onWrapInGroup}>
            <IconPlaceholder
              className="size-4"
              hugeicons="RepeatIcon"
              lucide="Repeat2Icon"
              phosphor="RepeatIcon"
              remixicon="RiRepeatLine"
              tabler="IconRepeat"
            />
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
