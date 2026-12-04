"use client";

import {
  flattenStatusOptions,
  getGroupCheckState,
  getStatusGroups,
  type PropertyMeta,
  resolveSelectedOptions,
  type StatusGroup,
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
import { Separator } from "@sparkyidea/ui/components/separator";
import { cn } from "@/lib/utils";
import { CommandChip } from "@/registry/base-nova/components/dataview/shared/command-chips";
import { TriStateCheckbox } from "@/registry/base-nova/components/dataview/shared/tri-state-checkbox";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import {
  getBadgeClasses,
  getBadgeTextColorClass,
} from "@/registry/base-nova/lib/dataview/badge-colors";
import { StatusIcon } from "@/registry/base-nova/lib/dataview/property-icons";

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

// ============================================================================
// StatusBody - Shared content
// ============================================================================

interface StatusBodyProps {
  className?: string;
  "data-slot": string;
  groups: StatusGroup[];
  selection: MultiValueFilterState;
}

function StatusBody({
  className,
  "data-slot": dataSlot,
  groups,
  selection,
}: StatusBodyProps) {
  const labels = useDataViewLabels();
  const { selectedValues, toggle, toggleGroup, clearAll } = selection;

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

            return (
              <div key={group.name}>
                {/* Group header */}
                <CommandItem
                  className="cn-dataview-popup-inner"
                  onSelect={() =>
                    toggleGroup(group.options, groupCheckState !== true)
                  }
                  value={`group-${group.name}`}
                >
                  <TriStateCheckbox
                    checked={groupCheckState === true}
                    className="[&_svg]:text-current"
                    indeterminate={groupCheckState === "indeterminate"}
                  />
                  <span className={`flex ${textClass}`}>
                    <StatusIcon className="size-4" icon={group.icon} />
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
                      onSelect={() => toggle(optionValue)}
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
                        <StatusIcon
                          className="size-3 text-current"
                          icon={group.icon}
                        />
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
            onClick={clearAll}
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
  const groups = getStatusGroups(property.config);
  const selection = useMultiValueFilter(rule.value, onValueChange);
  const labels = useDataViewLabels();

  // Map selected values to options to get colors
  const selectedOptions = resolveSelectedOptions(
    selection.selectedValues,
    flattenStatusOptions(groups)
  );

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
              return (
                <CommandChip
                  className={getBadgeClasses(option.color)}
                  key={option.value}
                  showRemove={false}
                >
                  <StatusIcon
                    className="size-3 text-current"
                    icon={option.icon}
                  />
                  {option.value}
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
        <StatusBody
          data-slot="dataview-status-advance-filter-content"
          groups={groups}
          selection={selection}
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
  const selection = useMultiValueFilter(rule.value, onValueChange);

  return (
    <StatusBody
      className={className}
      data-slot="dataview-status-value-editor"
      groups={getStatusGroups(property.config)}
      selection={selection}
    />
  );
}

export type { StatusFilterValueProps };
export { StatusAdvanceFilter, StatusValueEditor };
