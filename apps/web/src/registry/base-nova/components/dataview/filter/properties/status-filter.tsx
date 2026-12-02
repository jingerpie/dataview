"use client";

import type {
  BadgeColor,
  PropertyMeta,
  StatusConfig,
  StatusGroup,
  WhereRule,
} from "@jingerpie/dataview-core";
import { extractSelectValues } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Checkbox } from "@sparkyidea/ui/components/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { Separator } from "@sparkyidea/ui/components/separator";
import { ChevronDownIcon, CircleDashed } from "lucide-react";
import { cn } from "@/lib/utils";
import { CommandChip } from "@/registry/base-nova/components/dataview/shared/command-chips";
import { TriStateCheckbox } from "@/registry/base-nova/components/dataview/shared/tri-state-checkbox";
import {
  getBadgeClasses,
  getBadgeTextColorClass,
} from "@/registry/base-nova/lib/dataview/badge-colors";

// ============================================================================
// Types
// ============================================================================

interface StatusFilterValueProps {
  /** Additional class names */
  className?: string;
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

interface StatusOption {
  color: BadgeColor;
  group: string;
  icon?: StatusGroup["icon"];
  value: string;
}

// ============================================================================
// Helper: Flatten groups into options with color
// ============================================================================

function flattenStatusOptions(
  config: StatusConfig | undefined
): StatusOption[] {
  if (!config?.groups) {
    return [];
  }
  return config.groups.flatMap((group) =>
    group.options.map((value) => ({
      value,
      color: group.color,
      group: group.name,
      icon: group.icon,
    }))
  );
}

// ============================================================================
// StatusBody - Shared content
// ============================================================================

interface StatusBodyProps {
  className?: string;
  "data-slot": string;
  groups: StatusGroup[];
  onClearAll: () => void;
  onToggle: (value: string) => void;
  onToggleGroup: (groupOptions: string[], checked: boolean) => void;
  selectedValues: string[];
}

function getGroupCheckState(
  groupOptions: string[],
  selectedValues: string[]
): boolean | "indeterminate" {
  const selectedCount = groupOptions.filter((opt) =>
    selectedValues.includes(opt)
  ).length;

  if (selectedCount === 0) {
    return false;
  }
  if (selectedCount === groupOptions.length) {
    return true;
  }
  return "indeterminate";
}

function StatusBody({
  className,
  "data-slot": dataSlot,
  groups,
  selectedValues,
  onToggle,
  onToggleGroup,
  onClearAll,
}: StatusBodyProps) {
  const labels = useDataViewLabels();

  return (
    <Command
      className={cn("p-0", className)}
      data-slot={dataSlot}
      shouldFilter={false}
    >
      {/* Options list - grouped */}
      <CommandList>
        <CommandEmpty>{labels.noOptions}</CommandEmpty>
        <CommandGroup>
          {groups.map((group) => {
            const groupCheckState = getGroupCheckState(
              group.options,
              selectedValues
            );
            const textClass = getBadgeTextColorClass(group.color);
            const Icon = group.icon ?? CircleDashed;

            return (
              <div key={group.name}>
                {/* Group header */}
                <CommandItem
                  className="cn-dataview-popup-inner"
                  onSelect={() =>
                    onToggleGroup(group.options, groupCheckState !== true)
                  }
                  value={`group-${group.name}`}
                >
                  <TriStateCheckbox
                    checked={groupCheckState === true}
                    className="[&_svg]:text-current"
                    indeterminate={groupCheckState === "indeterminate"}
                  />
                  <span className={`flex ${textClass}`}>
                    <Icon className="size-4" />
                  </span>
                  <span className="font-semibold text-muted-foreground">
                    {group.name}
                  </span>
                </CommandItem>

                {/* Group options */}
                {group.options.map((optionValue) => {
                  const isSelected = selectedValues.includes(optionValue);
                  return (
                    <CommandItem
                      className="cn-dataview-popup-inner pl-4"
                      key={optionValue}
                      onSelect={() => onToggle(optionValue)}
                      value={optionValue}
                    >
                      <Checkbox
                        checked={isSelected}
                        className="[&_svg]:text-current"
                      />
                      <CommandChip
                        className={getBadgeClasses(group.color)}
                        showRemove={false}
                      >
                        <Icon className="size-3 text-current" />
                        {optionValue}
                      </CommandChip>
                    </CommandItem>
                  );
                })}
              </div>
            );
          })}
        </CommandGroup>
      </CommandList>

      {/* Clear selection footer */}
      {selectedValues.length > 0 && (
        <div className="sticky bottom-0">
          <Separator className="mb-1" />
          <Button
            className="w-full justify-start"
            onClick={onClearAll}
            variant="ghost"
          >
            {labels.clearSelection}
          </Button>
        </div>
      )}
    </Command>
  );
}

// ============================================================================
// StatusAdvanceFilter - Row mode (Popover only, no header)
// ============================================================================

function StatusAdvanceFilter({
  className,
  contentClassName,
  rule,
  property,
  onValueChange,
}: StatusFilterValueProps & {
  /** Classes for the popover content */
  contentClassName?: string;
}) {
  const config = property.config as StatusConfig | undefined;
  const groups = config?.groups ?? [];
  const options = flattenStatusOptions(config);
  const selectedValues = extractSelectValues(rule.value);
  const labels = useDataViewLabels();

  // Map selected values to options to get colors
  const selectedOptions = selectedValues
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is StatusOption => o !== undefined);

  const handleToggle = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onValueChange(newValues);
  };

  const handleToggleGroup = (groupOptions: string[], checked: boolean) => {
    if (checked) {
      const newValues = [...new Set([...selectedValues, ...groupOptions])];
      onValueChange(newValues);
    } else {
      const newValues = selectedValues.filter((v) => !groupOptions.includes(v));
      onValueChange(newValues);
    }
  };

  const handleClearAll = () => {
    onValueChange([]);
  };

  return (
    <Popover>
      <PopoverTrigger
        data-slot="dataview-status-advance-filter"
        render={
          <Button className={cn("max-w-100", className)} variant="outline" />
        }
      >
        {selectedOptions.length > 0 ? (
          <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">
            {selectedOptions.map((option) => {
              const Icon = option.icon ?? CircleDashed;
              return (
                <CommandChip
                  className={getBadgeClasses(option.color)}
                  key={option.value}
                  showRemove={false}
                >
                  <Icon className="size-3 text-current" />
                  {option.value}
                </CommandChip>
              );
            })}
          </div>
        ) : (
          <span className="text-muted-foreground">{labels.selectOption}</span>
        )}
        <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-xl",
          contentClassName
        )}
      >
        <StatusBody
          data-slot="dataview-status-advance-filter-content"
          groups={groups}
          onClearAll={handleClearAll}
          onToggle={handleToggle}
          onToggleGroup={handleToggleGroup}
          selectedValues={selectedValues}
        />
      </PopoverContent>
    </Popover>
  );
}

// ============================================================================
// StatusValueEditor - Inline editor for SimpleFilterEditor
// ============================================================================

function StatusValueEditor({
  className,
  rule,
  property,
  onValueChange,
}: StatusFilterValueProps) {
  const config = property.config as StatusConfig | undefined;
  const groups = config?.groups ?? [];
  const selectedValues = extractSelectValues(rule.value);

  const handleToggle = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onValueChange(newValues);
  };

  const handleToggleGroup = (groupOptions: string[], checked: boolean) => {
    if (checked) {
      const newValues = [...new Set([...selectedValues, ...groupOptions])];
      onValueChange(newValues);
    } else {
      const newValues = selectedValues.filter((v) => !groupOptions.includes(v));
      onValueChange(newValues);
    }
  };

  const handleClearAll = () => {
    onValueChange([]);
  };

  return (
    <StatusBody
      className={className}
      data-slot="dataview-status-value-editor"
      groups={groups}
      onClearAll={handleClearAll}
      onToggle={handleToggle}
      onToggleGroup={handleToggleGroup}
      selectedValues={selectedValues}
    />
  );
}

export type { StatusFilterValueProps };
export { StatusAdvanceFilter, StatusValueEditor };
