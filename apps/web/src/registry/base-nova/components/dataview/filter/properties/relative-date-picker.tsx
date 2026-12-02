"use client";

import {
  getRelativeDateRange,
  type RelativeDirection,
  type RelativeToTodayValue,
  type RelativeUnit,
} from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { Calendar } from "@sparkyidea/ui/components/calendar";
import { Input } from "@sparkyidea/ui/components/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@sparkyidea/ui/components/select";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface RelativeDatePickerProps {
  /** Additional class names */
  className?: string;
  /** Callback when value changes */
  onChange: (value: RelativeToTodayValue) => void;
  /** Current value as [direction, count, unit] array */
  value: RelativeToTodayValue | undefined;
}

const getDirectionItems = (labels: DataViewLabels) => [
  { label: labels.relativePast, value: "past" },
  { label: labels.relativeThis, value: "this" },
  { label: labels.relativeNext, value: "next" },
];

const getUnitItems = (labels: DataViewLabels) => [
  { label: labels.unitDay, value: "day" },
  { label: labels.unitWeek, value: "week" },
  { label: labels.unitMonth, value: "month" },
  { label: labels.unitYear, value: "year" },
];

// ============================================================================
// Shared dropdowns component
// ============================================================================

interface RelativeDateDropdownsProps {
  className?: string;
  "data-slot"?: string;
  onChange: (value: RelativeToTodayValue) => void;
  value: RelativeToTodayValue | undefined;
}

function RelativeDateDropdowns({
  value,
  onChange,
  className,
  "data-slot": dataSlot,
}: RelativeDateDropdownsProps) {
  // Value is [direction, count, unit]
  const [direction, count, unit] = value ?? ["this", 1, "week"];
  const labels = useDataViewLabels();
  const directionItems = getDirectionItems(labels);
  const unitItems = getUnitItems(labels);

  // Show count input only for past/next (not "this")
  const showCount = direction !== "this";

  // Handle direction change
  const handleDirectionChange = (newDirection: RelativeDirection | null) => {
    if (!newDirection) {
      return;
    }
    onChange([newDirection, count, unit]);
  };

  // Typed text stays local until blur, so filter-state updates can't reset
  // it mid-typing; valid counts (>= 1) apply as you type
  const [countDraft, setCountDraft] = useState<string | null>(null);

  // Handle count change
  const handleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const draft = e.target.value;
    setCountDraft(draft);
    const newCount = Number.parseInt(draft, 10);
    if (newCount >= 1) {
      onChange([direction, newCount, unit]);
    }
  };

  // Handle unit change
  const handleUnitChange = (newUnit: RelativeUnit | null) => {
    if (!newUnit) {
      return;
    }
    onChange([direction, count, newUnit]);
  };

  return (
    <div className={cn("flex w-full gap-2", className)} data-slot={dataSlot}>
      <Select
        items={directionItems}
        onValueChange={handleDirectionChange}
        value={direction}
      >
        <SelectTrigger className="cn-dataview-popup-inner min-w-22 flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {directionItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {/* Count input - only show for past/next, fixed width */}
      {showCount && (
        <Input
          className="cn-dataview-popup-inner w-16"
          min={1}
          onBlur={() => setCountDraft(null)}
          onChange={handleCountChange}
          type="number"
          value={countDraft ?? count}
        />
      )}

      <Select items={unitItems} onValueChange={handleUnitChange} value={unit}>
        <SelectTrigger className="cn-dataview-popup-inner min-w-22 flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {unitItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

// ============================================================================
// ReadOnlyRangeCalendar - Stock Calendar that only displays a range
// ============================================================================

const ignoreSelect = () => undefined;

interface ReadOnlyRangeCalendarProps {
  defaultMonth?: Date;
  from: Date;
  to: Date;
}

/**
 * Shows a computed range on the stock Calendar. Selection is controlled and
 * every select (pointer or keyboard) is ignored; day cells also ignore the
 * pointer so they show no hover state. Month navigation still works.
 */
function ReadOnlyRangeCalendar({
  defaultMonth,
  from,
  to,
}: ReadOnlyRangeCalendarProps) {
  return (
    <Calendar
      className="[&_[data-day]]:pointer-events-none"
      defaultMonth={defaultMonth}
      mode="range"
      onSelect={ignoreSelect}
      selected={{ from, to }}
    />
  );
}

// ============================================================================
// RelativeDatePickerContent - For filter chips (dropdowns + readonly calendar)
// ============================================================================

/**
 * Content component for relative date picker.
 * Renders as dropdowns + readonly calendar - used inside filter chip popover.
 */
function RelativeDatePickerContent({
  className,
  value,
  onChange,
}: RelativeDatePickerProps) {
  // Value is [direction, count, unit]
  const [direction, count, unit] = value ?? ["this", 1, "week"];

  // Calculate date range for calendar display
  const now = new Date();
  const dateRange = getRelativeDateRange(now, direction, count, unit) ?? {
    start: now,
    end: now,
  };

  return (
    <div
      className={cn("flex flex-col items-center", className)}
      data-slot="dataview-relative-date-picker-content"
    >
      {/* Dropdowns and count input */}
      <RelativeDateDropdowns
        className="p-1 pb-0"
        onChange={onChange}
        value={value}
      />

      {/* Calendar - display only, shows computed range */}
      {/* Key forces re-mount when range changes to update displayed month */}
      {/* Using defaultMonth instead of month to allow navigation with < > buttons */}
      <ReadOnlyRangeCalendar
        defaultMonth={dateRange.start}
        from={dateRange.start}
        key={`${direction}-${count}-${unit}`}
        to={dateRange.end}
      />
    </div>
  );
}

// ============================================================================
// RelativeDatePicker - For advanced filter rules (inline dropdowns only)
// ============================================================================

/**
 * Full picker component without popover.
 * Renders as inline dropdowns only (no calendar) - used in advanced filter rules.
 */
function RelativeDatePicker({
  className,
  value,
  onChange,
}: RelativeDatePickerProps) {
  return (
    <RelativeDateDropdowns
      className={className}
      data-slot="dataview-relative-date-picker"
      onChange={onChange}
      value={value}
    />
  );
}

export type { RelativeToTodayValue } from "@jingerpie/dataview-core";
export type { RelativeDatePickerProps };
export { RelativeDatePicker, RelativeDatePickerContent };
