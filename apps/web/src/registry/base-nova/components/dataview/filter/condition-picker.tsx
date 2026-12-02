"use client";

import type {
  FilterCondition,
  PropertyMeta,
  PropertyType,
} from "@jingerpie/dataview-core";
import {
  getFilterConditions,
  getFilterConditionsForProperty,
} from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Command,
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
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface ConditionPickerProps {
  className?: string;
  condition: FilterCondition;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Inline style (no border, transparent) for filter chips */
  inline?: boolean;
  onConditionChange: (condition: FilterCondition) => void;
  /** Full property metadata — used to resolve rollup effective type */
  property?: PropertyMeta;
  /** Property type determines available conditions */
  propertyType: PropertyType;
}

function ConditionPicker({
  condition,
  onConditionChange,
  propertyType,
  property,
  inline,
  className,
  contentClassName,
}: ConditionPickerProps) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();
  const items = (
    property && property.type === "rollup"
      ? getFilterConditionsForProperty(property)
      : getFilterConditions(propertyType)
  ).map((item) => ({
    ...item,
    label: labels.condition({
      label: item.label,
      operator: item.value,
      propertyType,
    }),
  }));
  const selected = items.find((item) => item.value === condition);

  const handleSelect = (value: string) => {
    onConditionChange(value as FilterCondition);
    setOpen(false);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-condition-picker"
        render={
          <Button
            className={cn(className)}
            size={inline ? "sm" : "default"}
            variant={inline ? "ghost" : "outline"}
          />
        }
      >
        <span>{selected?.label ?? condition}</span>
        <IconPlaceholder
          className={cn(
            "pointer-events-none text-muted-foreground",
            inline ? "size-3" : "size-4"
          )}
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
          "cn-dataview-popup cn-dataview-popup-auto-xs",
          contentClassName
        )}
      >
        <Command
          className="p-0"
          data-slot="dataview-condition-picker-content"
          value={selected?.label}
        >
          <CommandList>
            <CommandGroup>
              {items.map((item) => (
                <CommandItem
                  className="cn-dataview-popup-inner"
                  key={item.value}
                  onSelect={() => handleSelect(item.value)}
                  value={item.label}
                >
                  {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export type { ConditionPickerProps };
export { ConditionPicker };
