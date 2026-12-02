"use client";

import type { PropertyMeta, WhereRule } from "@jingerpie/dataview-core";
import type { DateRangeValue } from "@/registry/base-nova/components/dataview/filter/properties/range-date-picker";
import {
  RangeDatePicker,
  RangeDatePickerContent,
} from "@/registry/base-nova/components/dataview/filter/properties/range-date-picker";
import type { RelativeToTodayValue } from "@/registry/base-nova/components/dataview/filter/properties/relative-date-picker";
import {
  RelativeDatePicker,
  RelativeDatePickerContent,
} from "@/registry/base-nova/components/dataview/filter/properties/relative-date-picker";
import {
  SingleDatePicker,
  SingleDatePickerContent,
} from "@/registry/base-nova/components/dataview/filter/properties/single-date-picker";

// ============================================================================
// Types
// ============================================================================

interface DateFilterValueProps {
  /** Additional class names, passed to the date picker */
  className?: string;
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

// ============================================================================
// DateAdvanceFilter - Row mode (date picker components)
// ============================================================================

function DateAdvanceFilter({
  className,
  rule,
  onValueChange,
}: DateFilterValueProps) {
  if (rule.condition === "isBetween") {
    return (
      <RangeDatePicker
        className={className}
        onChange={onValueChange}
        value={rule.value as DateRangeValue | undefined}
      />
    );
  }

  if (rule.condition === "isRelativeToToday") {
    return (
      <RelativeDatePicker
        className={className}
        onChange={onValueChange}
        value={rule.value as RelativeToTodayValue | undefined}
      />
    );
  }

  return (
    <SingleDatePicker
      className={className}
      onChange={(value) => onValueChange(value)}
      value={rule.value as string | undefined}
    />
  );
}

// ============================================================================
// DateValueEditor - Inline editor for SimpleFilterEditor
// ============================================================================

function DateValueEditor({
  className,
  rule,
  onValueChange,
}: DateFilterValueProps) {
  if (rule.condition === "isBetween") {
    return (
      <RangeDatePickerContent
        className={className}
        onChange={onValueChange}
        value={rule.value as DateRangeValue | undefined}
      />
    );
  }

  if (rule.condition === "isRelativeToToday") {
    return (
      <RelativeDatePickerContent
        className={className}
        onChange={onValueChange}
        value={rule.value as RelativeToTodayValue | undefined}
      />
    );
  }

  return (
    <SingleDatePickerContent
      className={className}
      onChange={onValueChange}
      value={rule.value as string | undefined}
    />
  );
}

export type { DateFilterValueProps };
export { DateAdvanceFilter, DateValueEditor };
