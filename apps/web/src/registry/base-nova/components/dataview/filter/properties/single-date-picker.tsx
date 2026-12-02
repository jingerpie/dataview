"use client";

import {
  formatDateForDisplay,
  parseDate,
  parseValue,
  toDateOnlyString,
} from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Calendar } from "@sparkyidea/ui/components/calendar";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@sparkyidea/ui/components/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@sparkyidea/ui/components/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { Separator } from "@sparkyidea/ui/components/separator";
import {
  addDays,
  addMonths,
  addWeeks,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import type * as React from "react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

// ============================================================================
// Shared Types & Constants
// ============================================================================

type DatePreset =
  | "today"
  | "tomorrow"
  | "yesterday"
  | "one_week_ago"
  | "one_week_from_now"
  | "one_month_ago"
  | "one_month_from_now"
  | "custom";

/** Preset labels for display in input field and dropdown */
const getPresetLabels = (
  labels: DataViewLabels
): Record<Exclude<DatePreset, "custom">, string> => ({
  today: labels.today,
  tomorrow: labels.tomorrow,
  yesterday: labels.yesterday,
  one_week_ago: labels.oneWeekAgo,
  one_week_from_now: labels.oneWeekFromNow,
  one_month_ago: labels.oneMonthAgo,
  one_month_from_now: labels.oneMonthFromNow,
});

const PRESET_VALUES: Exclude<DatePreset, "custom">[] = [
  "today",
  "tomorrow",
  "yesterday",
  "one_week_ago",
  "one_week_from_now",
  "one_month_ago",
  "one_month_from_now",
];

/**
 * SingleDatePicker props shared between filter UI and inline editors.
 */
interface SingleDatePickerProps {
  /** Additional class names */
  className?: string;
  /** Callback when value changes (receives ISO string) */
  onChange: (value: string) => void;
  /** Current value (ISO string or timestamp) */
  value: string | number | undefined;
}

// ============================================================================
// Shared Utilities
// ============================================================================

/** Get the first day of the month for calendar display */
function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getDateFromPreset(preset: DatePreset): Date | null {
  const now = new Date();
  switch (preset) {
    case "today":
      return now;
    case "tomorrow":
      return addDays(now, 1);
    case "yesterday":
      return subDays(now, 1);
    case "one_week_ago":
      return subWeeks(now, 1);
    case "one_week_from_now":
      return addWeeks(now, 1);
    case "one_month_ago":
      return subMonths(now, 1);
    case "one_month_from_now":
      return addMonths(now, 1);
    case "custom":
      return null;
    default:
      return null;
  }
}

// ============================================================================
// Shared Body Component (input + dropdown + calendar)
// ============================================================================

interface SingleDatePickerBodyProps extends SingleDatePickerProps {
  autoFocus?: boolean;
  /** Classes for the input row */
  inputClassName?: string;
}

/**
 * Shared body component with input, preset dropdown, and calendar.
 * Used by both simple chip popover and advanced filter popover.
 */
function SingleDatePickerBody({
  value,
  onChange,
  className,
  inputClassName,
}: SingleDatePickerBodyProps) {
  const [preset, setPreset] = useState<Exclude<DatePreset, "custom"> | null>(
    null
  );
  const [draft, setDraft] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(true);
  const [displayMonth, setDisplayMonth] = useState<Date>(() => new Date());
  const labels = useDataViewLabels();
  const presetLabels = getPresetLabels(labels);

  const dateValue = parseValue(value);
  const isPresetMode = preset !== null && draft === null;
  const displayValue = isPresetMode
    ? presetLabels[preset]
    : (draft ?? (dateValue ? formatDateForDisplay(dateValue) : ""));

  // Sync displayMonth when value changes externally
  useEffect(() => {
    if (dateValue) {
      setDisplayMonth(getMonthStart(dateValue));
    }
  }, [dateValue]);

  const handlePresetSelect = (
    selected: Exclude<DatePreset, "custom"> | "custom"
  ) => {
    if (selected === "custom") {
      setPreset(null);
      setDraft("");
      setIsValid(true);
    } else {
      setPreset(selected);
      setDraft(null);
      setIsValid(true);
      const date = getDateFromPreset(selected);
      if (date) {
        setDisplayMonth(getMonthStart(date));
        onChange(toDateOnlyString(date));
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value;
    setDraft(text);
    setIsValid(true);
    setPreset(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.currentTarget.blur();
    }
  };

  const handleBlur = () => {
    if (!draft) {
      return;
    }

    const parsed = parseDate(draft);
    if (parsed) {
      const formatted = formatDateForDisplay(parsed);
      setDraft(formatted);
      setIsValid(true);
      setDisplayMonth(getMonthStart(parsed));
      onChange(toDateOnlyString(parsed));
    } else {
      setIsValid(false);
    }
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    setPreset(null);
    setDraft(null);
    setIsValid(true);
    if (date) {
      setDisplayMonth(getMonthStart(date));
    }
    onChange(date ? toDateOnlyString(date) : "");
  };

  const handleClear = () => {
    setPreset(null);
    setDraft(null);
    setIsValid(true);
    onChange("");
  };

  /** Presets without "custom" for dropdown */
  const presetOptions = PRESET_VALUES.map((presetValue) => ({
    value: presetValue,
    label: presetLabels[presetValue],
  }));

  return (
    <div
      className={cn("flex flex-col items-center", className)}
      data-slot="dataview-single-date-picker-content"
    >
      <div className={cn("flex w-full p-1.5 pb-0.5", inputClassName)}>
        <InputGroup
          className={cn(
            "cn-dataview-popup-inner",
            !isValid && "border-destructive"
          )}
        >
          <InputGroupInput
            autoFocus={true}
            onBlur={handleBlur}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={labels.selectOrTypeDate}
            readOnly={isPresetMode}
            value={displayValue}
          />
          <InputGroupAddon align="inline-end" className="gap-0">
            {displayValue && !isPresetMode && (
              <InputGroupButton
                aria-label={labels.clearDate}
                onClick={handleClear}
                size="icon-xs"
                variant="ghost"
              >
                <IconPlaceholder
                  hugeicons="Cancel01Icon"
                  lucide="XIcon"
                  phosphor="XIcon"
                  remixicon="RiCloseLine"
                  tabler="IconX"
                />
              </InputGroupButton>
            )}
            <Separator orientation="vertical" />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <InputGroupButton
                    aria-label={labels.selectDate}
                    size="icon-xs"
                    variant="ghost"
                  />
                }
              >
                <IconPlaceholder
                  hugeicons="ArrowDown01Icon"
                  lucide="ChevronDownIcon"
                  phosphor="CaretDownIcon"
                  remixicon="RiArrowDownSLine"
                  tabler="IconChevronDown"
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-auto">
                {presetOptions.map((presetOption) => (
                  <DropdownMenuCheckboxItem
                    checked={preset === presetOption.value}
                    key={presetOption.value}
                    onCheckedChange={() =>
                      handlePresetSelect(presetOption.value)
                    }
                  >
                    {presetOption.label}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuCheckboxItem
                  checked={preset === null && draft !== null}
                  onCheckedChange={() => handlePresetSelect("custom")}
                >
                  {labels.customDate}
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <Calendar
        mode="single"
        month={displayMonth}
        onMonthChange={setDisplayMonth}
        onSelect={handleCalendarSelect}
        selected={dateValue}
      />
    </div>
  );
}

// ============================================================================
// SingleDatePickerContent - For filter chips (with padding)
// ============================================================================

/**
 * Content component for single date picker.
 * Shows an input field (disabled when preset selected) with a dropdown for presets.
 * Calendar is always visible below.
 * Used inside filter chip popover.
 */
function SingleDatePickerContent({
  className,
  value,
  onChange,
}: SingleDatePickerProps) {
  return (
    <SingleDatePickerBody
      className={className}
      inputClassName="p-1 pb-0"
      onChange={onChange}
      value={value}
    />
  );
}

// ============================================================================
// SingleDatePicker - For advanced filter rules (popover trigger)
// ============================================================================

/**
 * Full picker component with trigger.
 * Renders as a button that opens the picker body in a popover.
 * Used in advanced filter rules.
 */
function SingleDatePicker({
  className,
  contentClassName,
  value,
  onChange,
}: SingleDatePickerProps & {
  /** Classes for the popover content */
  contentClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();
  const dateValue = parseValue(value);

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-single-date-picker"
        render={<Button className={cn(className)} variant="outline" />}
      >
        <span className={dateValue ? undefined : "text-muted-foreground"}>
          {dateValue ? formatDateForDisplay(dateValue) : labels.selectDate}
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
          "cn-dataview-popup cn-dataview-popup-xl",
          contentClassName
        )}
      >
        <SingleDatePickerBody onChange={onChange} value={value} />
      </PopoverContent>
    </Popover>
  );
}

export type { SingleDatePickerProps };
export { SingleDatePicker, SingleDatePickerContent };
