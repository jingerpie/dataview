"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SortTriggerProps {
  /** Content to show in the popover (Picker, Editor, or BulkEditor) */
  children: ReactNode;
  /** Classes for the trigger button */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Number of active sorts (for "count" variant) */
  count?: number;
  /** `data-slot` of the trigger button, for components that compose this one */
  "data-slot"?: string;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Controlled open state */
  open?: boolean;
  /**
   * Trigger variant:
   * - `count` - Shows sort count: "3 sorts ▾"
   * - `add` - Shows add button: "+ Sort"
   * - `icon` - Shows icon only: "↕"
   */
  variant?: "count" | "add" | "icon";
}

/**
 * Sort trigger button that opens a popover with sort content.
 *
 * This is a shell component - pass any sort content as children:
 * - SortPicker (for adding first sort)
 * - SortEditor (for editing single sort)
 * - SortBulkEditor (for managing all sorts)
 *
 * Variants:
 * - `count` - [↕ 3 sorts ▾] - use when sorts exist
 * - `add` - [+ Sort] - use when no sorts exist
 * - `icon` - [↕] - compact icon-only button
 */
function SortTrigger({
  children,
  className,
  contentClassName,
  "data-slot": dataSlot = "dataview-sort-trigger",
  count = 0,
  variant = "count",
  open: controlledOpen,
  onOpenChange,
}: SortTriggerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const labels = useDataViewLabels();

  // Support both controlled and uncontrolled modes
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const setOpen = isControlled
    ? (onOpenChange ?? setUncontrolledOpen)
    : setUncontrolledOpen;

  const renderTrigger = () => {
    switch (variant) {
      case "add":
        return (
          <PopoverTrigger
            className={className}
            data-slot={dataSlot}
            render={<Button variant="outline" />}
          >
            <IconPlaceholder
              hugeicons="PlusSignIcon"
              lucide="PlusIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
              tabler="IconPlus"
            />
            <span>{labels.sort}</span>
          </PopoverTrigger>
        );

      case "icon":
        return (
          <PopoverTrigger
            className={className}
            data-slot={dataSlot}
            render={
              <Button
                aria-label={labels.openSort}
                size="icon"
                variant="ghost"
              />
            }
          >
            <IconPlaceholder
              hugeicons="Sorting05Icon"
              lucide="ArrowUpNarrowWideIcon"
              phosphor="SortAscendingIcon"
              remixicon="RiSortAsc"
              tabler="IconSortAscending"
            />
          </PopoverTrigger>
        );

      default: {
        const sortText = labels.sortCount(count);
        return (
          <PopoverTrigger
            className={cn("border-dashed", className)}
            data-slot={dataSlot}
            render={<Button size="sm" variant="outline" />}
          >
            <IconPlaceholder
              hugeicons="Sorting05Icon"
              lucide="ArrowUpNarrowWideIcon"
              phosphor="SortAscendingIcon"
              remixicon="RiSortAsc"
              tabler="IconSortAscending"
            />
            <span>{sortText}</span>
            <IconPlaceholder
              className="pointer-events-none size-4 text-muted-foreground"
              hugeicons="ArrowDown01Icon"
              lucide="ChevronDownIcon"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              tabler="IconChevronDown"
            />
          </PopoverTrigger>
        );
      }
    }
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      {renderTrigger()}
      <PopoverContent
        align="start"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-auto",
          contentClassName
        )}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}

export { SortTrigger, type SortTriggerProps };
