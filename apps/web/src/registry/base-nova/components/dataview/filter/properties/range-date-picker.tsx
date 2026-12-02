"use client";

import {
  type DateRangeValue,
  formatDateRangeLabel,
  parseValue,
} from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useDateRangeInput,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Calendar } from "@sparkyidea/ui/components/calendar";
import { Input } from "@sparkyidea/ui/components/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { type KeyboardEvent, useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

/** Commit a typed date on Enter by blurring the input. */
function blurOnEnter(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key === "Enter") {
    e.currentTarget.blur();
  }
}

interface RangeDatePickerProps {
  /** Additional class names */
  className?: string;
  /** Callback when value changes */
  onChange: (value: DateRangeValue) => void;
  /** Current value as [from, to] array */
  value: DateRangeValue | undefined;
}

// ============================================================================
// RangeDatePickerContent - For filter chips (inputs + calendar)
// ============================================================================

/**
 * Content component for range date picker.
 * Renders as inputs + calendar - used inside filter chip popover.
 */
function RangeDatePickerContent({
  className,
  value,
  onChange,
}: RangeDatePickerProps) {
  const labels = useDataViewLabels();
  const { from, to, selectRange } = useDateRangeInput({ value, onChange });

  return (
    <div
      className={cn("flex flex-col items-center", className)}
      data-slot="dataview-range-date-picker-content"
    >
      {/* Two inputs side by side */}
      <div className="flex w-full flex-col gap-2 p-1 pb-0">
        <Input
          className={cn(
            "cn-dataview-popup-inner h-8 w-full",
            !from.isValid && "border-destructive focus-visible:ring-destructive"
          )}
          onBlur={from.commit}
          onChange={(e) => from.setDraft(e.target.value)}
          onKeyDown={blurOnEnter}
          placeholder={labels.rangeStart}
          type="text"
          value={from.inputText}
        />
        <Input
          className={cn(
            "cn-dataview-popup-inner h-8 w-full",
            !to.isValid && "border-destructive focus-visible:ring-destructive"
          )}
          onBlur={to.commit}
          onChange={(e) => to.setDraft(e.target.value)}
          onKeyDown={blurOnEnter}
          placeholder={labels.rangeEnd}
          type="text"
          value={to.inputText}
        />
      </div>

      {/* Range calendar */}
      <Calendar
        mode="range"
        onSelect={selectRange}
        selected={{ from: from.date, to: to.date }}
      />
    </div>
  );
}

// ============================================================================
// RangeDatePicker - For advanced filter rules (Button trigger + Popover)
// ============================================================================

/**
 * Full picker component with trigger.
 * Renders as Button trigger → Popover with content - used in advanced filter rules.
 */
function RangeDatePicker({
  className,
  contentClassName,
  value,
  onChange,
}: RangeDatePickerProps & {
  /** Classes for the popover content */
  contentClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();

  const fromDate = parseValue(value?.[0] ?? undefined);
  const toDate = parseValue(value?.[1] ?? undefined);
  const rangeLabel = formatDateRangeLabel(fromDate, toDate);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-range-date-picker"
        render={<Button className={cn(className)} variant="outline" />}
      >
        <span className={rangeLabel ? undefined : "text-muted-foreground"}>
          {rangeLabel ?? labels.selectRange}
        </span>
        <IconPlaceholder
          className="pointer-events-none size-4 text-muted-foreground"
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          tabler="IconChevronDown"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-auto",
          contentClassName
        )}
      >
        <RangeDatePickerContent onChange={onChange} value={value} />
      </PopoverContent>
    </Popover>
  );
}

export type { DateRangeValue } from "@jingerpie/dataview-core";
export type { RangeDatePickerProps };
export { RangeDatePicker, RangeDatePickerContent };
