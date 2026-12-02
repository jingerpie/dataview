"use client";

import {
  type BadgeColor,
  filterOptionsBySearch,
  getSelectOptions,
  type PropertyMeta,
  resolveSelectedOptions,
  type SelectOption,
  type WhereRule,
} from "@jingerpie/dataview-core";
import {
  type MultiValueFilterState,
  useDataViewLabels,
  useMultiValueFilter,
} from "@jingerpie/dataview-react";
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
  options: SelectOption[];
  selection: MultiValueFilterState;
}

function SelectBody({
  className,
  "data-slot": dataSlot,
  options,
  selection,
}: SelectBodyProps) {
  const [search, setSearch] = useState("");
  const labels = useDataViewLabels();
  const { selectedValues, toggle, remove, clearAll } = selection;

  // Preserve insertion order by mapping selectedValues to options
  const selectedOptions = resolveSelectedOptions(selectedValues, options);
  const filteredOptions = filterOptionsBySearch(options, search);

  const handleSelect = (value: string) => {
    toggle(value);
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
        onClearAll={selectedOptions.length > 0 ? clearAll : undefined}
      >
        {selectedOptions.map((option) => {
          const color = (option.color ?? "gray") as BadgeColor;
          return (
            <CommandChip
              className={getBadgeClasses(color)}
              key={option.value}
              onRemove={() => remove(option.value)}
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
  const options = getSelectOptions(property.config);
  const selection = useMultiValueFilter(rule.value, onValueChange);
  const labels = useDataViewLabels();

  // Map selected values to options to get colors
  const selectedOptions = resolveSelectedOptions(
    selection.selectedValues,
    options
  );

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
          options={options}
          selection={selection}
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
  const selection = useMultiValueFilter(rule.value, onValueChange);

  return (
    <SelectBody
      className={className}
      data-slot="dataview-select-value-editor"
      options={getSelectOptions(property.config)}
      selection={selection}
    />
  );
}

export type { SelectFilterValueProps };
export { SelectAdvanceFilter, SelectValueEditor };
