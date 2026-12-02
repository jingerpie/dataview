"use client";

import {
  DATE_PRESETS,
  type DatePreset,
  formatDateForDisplay,
  parseValue,
} from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
  useSingleDateInput,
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
import { useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

// ============================================================================
// Shared Types & Constants
// ============================================================================

/** Preset labels for display in input field and dropdown */
const getPresetLabels = (
  labels: DataViewLabels
): Record<DatePreset, string> => ({
  today: labels.today,
  tomorrow: labels.tomorrow,
  yesterday: labels.yesterday,
  one_week_ago: labels.oneWeekAgo,
  one_week_from_now: labels.oneWeekFromNow,
  one_month_ago: labels.oneMonthAgo,
  one_month_from_now: labels.oneMonthFromNow,
});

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
  const labels = useDataViewLabels();
  const presetLabels = getPresetLabels(labels);
  const input = useSingleDateInput({ value, onChange });
  const displayValue =
    input.isPresetMode && input.preset
      ? presetLabels[input.preset]
      : input.inputText;

  return (
    <div
      className={cn("flex flex-col items-center", className)}
      data-slot="dataview-single-date-picker-content"
    >
      <div className={cn("flex w-full p-1.5 pb-0.5", inputClassName)}>
        <InputGroup
          className={cn(
            "cn-dataview-popup-inner",
            !input.isValid && "border-destructive"
          )}
        >
          <InputGroupInput
            autoFocus={true}
            onBlur={input.commitDraft}
            onChange={(e) => input.setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            placeholder={labels.selectOrTypeDate}
            readOnly={input.isPresetMode}
            value={displayValue}
          />
          <InputGroupAddon align="inline-end" className="gap-0">
            {displayValue && !input.isPresetMode && (
              <InputGroupButton
                aria-label={labels.clearDate}
                onClick={input.clear}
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
                {DATE_PRESETS.map((preset) => (
                  <DropdownMenuCheckboxItem
                    checked={input.preset === preset}
                    key={preset}
                    onCheckedChange={() => input.selectPreset(preset)}
                  >
                    {presetLabels[preset]}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuCheckboxItem
                  checked={input.isCustom}
                  onCheckedChange={() => input.selectPreset("custom")}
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
        month={input.displayMonth}
        onMonthChange={input.setDisplayMonth}
        onSelect={input.selectDate}
        selected={input.dateValue}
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
