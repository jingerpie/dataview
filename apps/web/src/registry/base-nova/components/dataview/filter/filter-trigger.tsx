"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { ChevronDownIcon, ListFilterIcon, PlusIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FilterTriggerProps {
  /** Content to show in the popover (Picker, Editor, etc.) */
  children: ReactNode;
  /** Additional class names for the trigger button */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Number of active filter rules (for "count" variant) */
  count?: number;
  /** `data-slot` of the trigger button, for components that compose this one */
  "data-slot"?: string;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Controlled open state */
  open?: boolean;
  /**
   * Trigger variant:
   * - `count` - Shows rule count: "3 rules ▾"
   * - `add` - Shows add button: "+ Filter"
   * - `icon` - Shows icon only: "≡"
   */
  variant?: "count" | "add" | "icon";
}

/**
 * Filter trigger button that opens a popover with filter content.
 *
 * This is a shell component - pass any filter content as children:
 * - FilterPicker (for adding new filter)
 * - AdvancedFilterEditor (for managing advanced filter)
 *
 * For simple filter chips, use SimpleFilterChip directly as it needs
 * property-specific trigger rendering.
 *
 * Variants:
 * - `count` - [≡ 3 rules ▾] - use for advanced filter chip
 * - `add` - [+ Filter] - use for add filter button
 * - `icon` - [≡] - compact icon-only button
 */
function FilterTrigger({
  children,
  className,
  contentClassName,
  count = 0,
  "data-slot": dataSlot = "dataview-filter-trigger",
  variant = "count",
  open: controlledOpen,
  onOpenChange,
}: FilterTriggerProps) {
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
            data-slot={dataSlot}
            render={
              <Button className={cn(className)} size="sm" variant="ghost" />
            }
          >
            <PlusIcon />
            <span>{labels.filter}</span>
          </PopoverTrigger>
        );

      case "icon":
        return (
          <PopoverTrigger
            data-slot={dataSlot}
            render={
              <Button
                aria-label={labels.openFilter}
                className={cn(className)}
                size="icon"
                variant="ghost"
              />
            }
          >
            <ListFilterIcon />
          </PopoverTrigger>
        );

      default: {
        const ruleText = labels.ruleCount(count);
        return (
          <PopoverTrigger
            data-slot={dataSlot}
            render={
              <Button
                className={cn("border-dashed", className)}
                size="sm"
                variant="outline"
              />
            }
          >
            <ListFilterIcon />
            <span>{ruleText}</span>
            <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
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

export { FilterTrigger, type FilterTriggerProps };
