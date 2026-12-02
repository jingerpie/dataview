"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import type { DataViewProperty, NumberConfig } from "@jingerpie/dataview-core";
import { useGroupParams } from "@jingerpie/dataview-react";
import { AccordionItem } from "@sparkyidea/ui/components/accordion";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { DataCell } from "@/registry/base-nova/components/dataview/views/data-cell";
import { StickyGroupLabel } from "@/registry/base-nova/components/dataview/views/sticky-group-label";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

/**
 * Group header trigger: leading right/down chevron instead of the stock
 * trailing chevron, so the group label sits next to it.
 */
function GroupSectionTrigger({
  className,
  children,
  ...props
}: AccordionPrimitive.Trigger.Props) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "cn-dataview-accordion-trigger group/accordion-trigger relative flex flex-1 items-center border border-transparent text-left font-medium text-sm outline-none transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:after:border-ring disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        data-slot="dataview-group-header"
        {...props}
      >
        <span className="pointer-events-none flex size-6 shrink-0 items-center justify-center">
          <IconPlaceholder
            className="size-4 text-muted-foreground group-aria-expanded/accordion-trigger:hidden"
            data-slot="accordion-trigger-icon"
            hugeicons="ArrowRight01Icon"
            lucide="ChevronRightIcon"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
            tabler="IconChevronRight"
          />
          <IconPlaceholder
            className="hidden size-4 text-muted-foreground group-aria-expanded/accordion-trigger:inline"
            data-slot="accordion-trigger-icon"
            hugeicons="ArrowDown01Icon"
            lucide="ChevronDownIcon"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
            tabler="IconChevronDown"
          />
        </span>
        {children}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

/**
 * Group body panel. Unlike the stock panel it lets content overflow while
 * open, so sticky headers and popovers inside the group are not clipped.
 */
function GroupSectionPanel({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      className="overflow-hidden text-sm data-closed:animate-accordion-up data-open:animate-accordion-down data-open:overflow-visible"
      data-slot="dataview-group-content"
      {...props}
    >
      <div
        className={cn(
          "h-(--accordion-panel-height) pt-0 pb-2.5 data-ending-style:h-0 data-starting-style:h-0 [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

/**
 * Get the showAs value from a date group config
 */
function getDateGroupShowAs(
  group: ReturnType<typeof useGroupParams>["group"]
): string | null {
  if (!group || group.propertyType !== "date") {
    return null;
  }
  return group.showAs;
}

/**
 * Format a date group key based on the showAs setting.
 * - day: "Aug 2, 2025"
 * - week: "Jul 27 - Aug 2, 2025"
 * - month: "Aug 2025"
 * - year: "2025"
 *
 * Returns null if the groupKey can't be parsed as a date.
 */
function formatDateGroupLabel(
  groupKey: string,
  showAs: string | null
): string | null {
  // Handle special cases
  if (groupKey === "Unknown" || groupKey === "No Date") {
    return groupKey;
  }

  // Try to parse the group key as a date
  const date = new Date(groupKey);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const monthShort = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();
  const year = date.getFullYear();

  switch (showAs) {
    case "day":
      // "Aug 2, 2025"
      return `${monthShort} ${day}, ${year}`;

    case "week": {
      // "Jul 27 - Aug 2, 2025"
      // The group key is the start of the week, calculate end (6 days later)
      const weekEnd = new Date(date);
      weekEnd.setDate(weekEnd.getDate() + 6);

      const startMonth = monthShort;
      const startDay = day;
      const endMonth = weekEnd.toLocaleString("en-US", { month: "short" });
      const endDay = weekEnd.getDate();
      const endYear = weekEnd.getFullYear();

      // If same month, just show "Aug 2-8, 2025"
      if (startMonth === endMonth && year === endYear) {
        return `${startMonth} ${startDay}-${endDay}, ${year}`;
      }
      // If different months but same year, show "Jul 27 - Aug 2, 2025"
      if (year === endYear) {
        return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
      }
      // If different years, show "Dec 29, 2024 - Jan 4, 2025"
      return `${startMonth} ${startDay}, ${year} - ${endMonth} ${endDay}, ${endYear}`;
    }

    case "month":
      // "Aug 2025"
      return `${monthShort} ${year}`;

    case "year":
      // "2025"
      return String(year);

    default:
      return null;
  }
}

// Regex patterns for parsing number range group keys
const LESS_THAN_REGEX = /^< (\d+)$/;
const PLUS_REGEX = /^(\d+)\+$/;
const RANGE_REGEX = /^(\d+)-(\d+)$/;

/**
 * Format a single number using NumberConfig settings
 */
function formatNumber(value: number, config?: NumberConfig): string {
  const {
    numberFormat = "number",
    decimalPlaces = 0,
    scale = 1,
  } = config ?? {};
  const scaled = scale === 1 ? value : value / scale;

  switch (numberFormat) {
    case "numberWithCommas":
      return scaled.toLocaleString(undefined, {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      });
    case "percentage":
      return `${scaled.toFixed(decimalPlaces)}%`;
    case "dollar":
      return `$${scaled.toLocaleString(undefined, {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      })}`;
    case "euro":
      return `€${scaled.toLocaleString(undefined, {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      })}`;
    case "pound":
      return `£${scaled.toLocaleString(undefined, {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces,
      })}`;
    default:
      return scaled.toFixed(decimalPlaces);
  }
}

/**
 * Format a number range group key (e.g., "0-100") into a display label
 * Returns null if the key is not a valid range format
 */
function formatNumberRangeLabel(
  groupKey: string,
  config?: NumberConfig
): string | null {
  // Handle special cases
  if (groupKey === "Unknown") {
    return "Unknown";
  }

  // Handle "< min" format
  const lessThanMatch = LESS_THAN_REGEX.exec(groupKey);
  if (lessThanMatch) {
    const min = Number(lessThanMatch[1]);
    return `< ${formatNumber(min, config)}`;
  }

  // Handle "max+" format
  const plusMatch = PLUS_REGEX.exec(groupKey);
  if (plusMatch) {
    const max = Number(plusMatch[1]);
    return `${formatNumber(max, config)}+`;
  }

  // Handle "min-max" range format
  const rangeMatch = RANGE_REGEX.exec(groupKey);
  if (rangeMatch) {
    const min = Number(rangeMatch[1]);
    const max = Number(rangeMatch[2]);
    return `${formatNumber(min, config)} to ${formatNumber(max, config)}`;
  }

  return null;
}

interface GroupSectionProps<TData> {
  /**
   * Render function for the group content
   * Receives the group items and should return the view-specific rendering
   */
  children: React.ReactNode;
  /** Additional class names for the group root */
  className?: string;
  /**
   * Group data with items
   */
  group: {
    key: string;
    items: TData[];
    count: number;
    displayCount?: string; // "99+" or actual count as string
    sortValue?: string | number;
  };

  /**
   * GroupBy property schema for styling the group header
   */
  groupByPropertyDef?: DataViewProperty<TData>;

  /**
   * Optional footer to render at the bottom of the group (e.g., LoadMore button)
   */
  renderFooter?: React.ReactNode;

  /**
   * Display aggregation counts in group headers (default: true)
   */
  showAggregation?: boolean;

  /**
   * Sticky header configuration
   */
  stickyHeader?: {
    /** Sticky axis: "vertical" (page scroll) or "horizontal" (inside overflow-x-auto) */
    axis?: "vertical" | "horizontal";
    /** Enable sticky header behavior */
    enabled: boolean;
    /** Offset from top of viewport (only used for vertical axis) */
    offset?: number;
  };
}

/**
 * GroupSection - Reusable group component for all view types
 * Renders a collapsible group header with the group content
 * Uses DataCell for consistent styling across all property types
 */
export function GroupSection<TData>({
  className,
  group,
  groupByPropertyDef,
  children,
  renderFooter,
  showAggregation = true,
  stickyHeader,
}: GroupSectionProps<TData>) {
  const itemRef = useRef<HTMLDivElement>(null);
  const { group: groupConfig } = useGroupParams();

  // Get the date showAs setting from group config
  const dateShowAs = getDateGroupShowAs(groupConfig);

  // For date properties with "relative" showAs, use "relativeGroup" format
  // which converts bucket start timestamps to labels (e.g., "Today", "Last 7 days", "Aug 2025")
  // For other date showAs values (day/week/month/year), the server returns pre-formatted strings
  // so we display them as-is without parsing
  const dateConfigOverride =
    groupByPropertyDef?.type === "date" && dateShowAs === "relative"
      ? { dateFormat: "relativeGroup" }
      : undefined;

  // For checkbox groups, convert "true"/"false" string to boolean for DataCell
  // "Checked"/"Unchecked" labels are rendered by CheckboxProperty
  const getGroupValue = () => {
    if (groupByPropertyDef?.type === "checkbox") {
      return group.key === "true";
    }
    return group.key;
  };

  // Render the group label based on property type
  const renderGroupLabel = () => {
    // For number properties, format the range string (e.g., "0-100" → "$0.00 to $100.00")
    if (groupByPropertyDef?.type === "number") {
      const rangeLabel = formatNumberRangeLabel(
        group.key,
        groupByPropertyDef.config
      );
      if (rangeLabel) {
        return <span className="text-sm tabular-nums">{rangeLabel}</span>;
      }
    }

    // For date properties with day/week/month/year showAs, format the label directly
    // (relative showAs uses DataCell with relativeGroup format)
    if (
      groupByPropertyDef?.type === "date" &&
      dateShowAs &&
      dateShowAs !== "relative"
    ) {
      const dateLabel = formatDateGroupLabel(group.key, dateShowAs);
      if (dateLabel) {
        return <span className="font-medium text-sm">{dateLabel}</span>;
      }
    }

    // For email and phone properties, render as plain text (not clickable links)
    if (
      groupByPropertyDef?.type === "email" ||
      groupByPropertyDef?.type === "phone"
    ) {
      return <span className="text-sm">{group.key || "-"}</span>;
    }

    // Use DataCell for property types (select, multiSelect, status, date/relative, checkbox, etc.)
    if (groupByPropertyDef) {
      return (
        <DataCell
          configOverride={dateConfigOverride}
          item={
            group.items[0] ?? ({ [groupByPropertyDef.id]: group.key } as TData)
          }
          property={groupByPropertyDef}
          value={getGroupValue()}
        />
      );
    }

    // Fallback for no property schema
    return <span className="font-medium text-sm">{group.key}</span>;
  };

  const triggerContent = (
    <GroupSectionTrigger className="h-10.5">
      <div className="flex items-center gap-2">
        {renderGroupLabel()}
        {showAggregation && (
          <span className="font-medium text-muted-foreground text-xs">
            {group.displayCount ?? group.count}
          </span>
        )}
      </div>
    </GroupSectionTrigger>
  );

  return (
    <AccordionItem
      className={cn("border-b-0 not-last:border-b-0", className)}
      data-slot="dataview-group-section"
      ref={itemRef}
      value={group.key}
    >
      {stickyHeader?.enabled ? (
        <StickyGroupLabel axis={stickyHeader.axis} offset={stickyHeader.offset}>
          {triggerContent}
        </StickyGroupLabel>
      ) : (
        triggerContent
      )}
      <GroupSectionPanel>
        {children}
        {renderFooter}
      </GroupSectionPanel>
    </AccordionItem>
  );
}
