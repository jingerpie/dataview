"use client";

import type {
  BadgeColor,
  PropertyMeta,
  SelectConfig,
  SelectOption,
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
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  CommandChip,
  CommandChips,
  CommandChipsInput,
} from "@/registry/base-nova/components/dataview/shared/command-chips";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { getBadgeClasses } from "@/registry/base-nova/lib/dataview/badge-colors";

// ============================================================================
// Types
// ============================================================================

interface SelectFilterValueProps {
  /** Additional class names */
  className?: string;
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

// ============================================================================
// SelectBody - Shared content using CommandChipsInput + Command
// ============================================================================

interface SelectBodyProps {
  className?: string;
  "data-slot": string;
  onClearAll: () => void;
  onRemove: (value: string) => void;
  onToggle: (value: string) => void;
  options: SelectOption[];
  selectedValues: string[];
}

function SelectBody({
  className,
  "data-slot": dataSlot,
  options,
  selectedValues,
  onToggle,
  onRemove,
  onClearAll,
}: SelectBodyProps) {
  const [search, setSearch] = useState("");
  const labels = useDataViewLabels();

  // Preserve insertion order by mapping selectedValues to options
  const selectedOptions = selectedValues
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is SelectOption => o !== undefined);

  const filteredOptions = options.filter((o) =>
    (o.name ?? o.value).toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (value: string) => {
    onToggle(value);
    setSearch("");
  };

  return (
    <Command
      className={cn("p-0", className)}
      data-slot={dataSlot}
      shouldFilter={false}
    >
      {/* Chips + search input */}
      <CommandChips
        clearAllLabel={labels.clearAll}
        onClearAll={selectedOptions.length > 0 ? onClearAll : undefined}
      >
        {selectedOptions.map((option) => {
          const color = (option.color ?? "gray") as BadgeColor;
          return (
            <CommandChip
              className={getBadgeClasses(color)}
              key={option.value}
              onRemove={() => onRemove(option.value)}
              removeLabel={labels.remove}
            >
              {option.name ?? option.value}
            </CommandChip>
          );
        })}
        <CommandChipsInput
          onValueChange={setSearch}
          placeholder={selectedOptions.length > 0 ? "" : labels.selectOptions}
          value={search}
        />
      </CommandChips>

      {/* Options list */}
      <CommandList>
        <CommandEmpty>{labels.noOptions}</CommandEmpty>
        <CommandGroup>
          {filteredOptions.map((option) => {
            const color = (option.color ?? "gray") as BadgeColor;
            const isSelected = selectedValues.includes(option.value);
            return (
              <CommandItem
                className="cn-dataview-popup-inner"
                key={option.value}
                onSelect={() => handleSelect(option.value)}
                value={option.value}
              >
                <Checkbox
                  checked={isSelected}
                  className="[&_svg]:text-current"
                />
                <CommandChip
                  className={getBadgeClasses(color)}
                  showRemove={false}
                >
                  {option.name ?? option.value}
                </CommandChip>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

// ============================================================================
// SelectAdvanceFilter - Row mode (Popover only, no header)
// ============================================================================

function SelectAdvanceFilter({
  className,
  contentClassName,
  rule,
  property,
  onValueChange,
}: SelectFilterValueProps & {
  /** Classes for the popover content */
  contentClassName?: string;
}) {
  const config = property.config as SelectConfig | undefined;
  const options: SelectOption[] = config?.options ?? [];
  const selectedValues = extractSelectValues(rule.value);
  const labels = useDataViewLabels();

  // Map selected values to options to get colors
  const selectedOptions = selectedValues
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is SelectOption => o !== undefined);

  const handleToggle = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onValueChange(newValues);
  };

  const handleRemove = (value: string) => {
    onValueChange(selectedValues.filter((v) => v !== value));
  };

  const handleClearAll = () => {
    onValueChange([]);
  };

  return (
    <Popover>
      <PopoverTrigger
        data-slot="dataview-select-advance-filter"
        render={
          <Button className={cn("max-w-100", className)} variant="outline" />
        }
      >
        {selectedOptions.length > 0 ? (
          <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">
            {selectedOptions.map((option) => {
              const color = (option.color ?? "gray") as BadgeColor;
              return (
                <CommandChip
                  className={getBadgeClasses(color)}
                  key={option.value}
                  showRemove={false}
                >
                  {option.name ?? option.value}
                </CommandChip>
              );
            })}
          </div>
        ) : (
          <span className="text-muted-foreground">{labels.selectOption}</span>
        )}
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
        <SelectBody
          data-slot="dataview-select-advance-filter-content"
          onClearAll={handleClearAll}
          onRemove={handleRemove}
          onToggle={handleToggle}
          options={options}
          selectedValues={selectedValues}
        />
      </PopoverContent>
    </Popover>
  );
}

// ============================================================================
// SelectValueEditor - Inline editor for SimpleFilterEditor
// ============================================================================

function SelectValueEditor({
  className,
  rule,
  property,
  onValueChange,
}: SelectFilterValueProps) {
  const config = property.config as SelectConfig | undefined;
  const options: SelectOption[] = config?.options ?? [];
  const selectedValues = extractSelectValues(rule.value);

  const handleToggle = (value: string) => {
    const newValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onValueChange(newValues);
  };

  const handleRemove = (value: string) => {
    onValueChange(selectedValues.filter((v) => v !== value));
  };

  const handleClearAll = () => {
    onValueChange([]);
  };

  return (
    <SelectBody
      className={className}
      data-slot="dataview-select-value-editor"
      onClearAll={handleClearAll}
      onRemove={handleRemove}
      onToggle={handleToggle}
      options={options}
      selectedValues={selectedValues}
    />
  );
}

export type { SelectFilterValueProps };
export { SelectAdvanceFilter, SelectValueEditor };
