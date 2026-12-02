"use client";

import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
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

const getLogicOptions = (labels: DataViewLabels) =>
  [
    {
      value: "and",
      label: labels.logicAnd,
      description: labels.logicAndDescription,
    },
    {
      value: "or",
      label: labels.logicOr,
      description: labels.logicOrDescription,
    },
  ] as const;

interface LogicPickerProps {
  /** Additional class names */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Whether this is the first rule (shows "Where" label) */
  isFirst: boolean;
  /** Whether this is the second rule (shows dropdown, can change logic) */
  isSecond: boolean;
  /** Current logic */
  logic: "and" | "or";
  /** Callback when logic changes */
  onLogicChange: (logic: "and" | "or") => void;
}

/**
 * Logic picker for filter rules.
 * - First rule shows static "Where" label
 * - Second rule shows "And" / "Or" dropdown (can change logic for entire group)
 * - Third+ rules show static "And" / "Or" label
 */
function LogicPicker({
  isFirst,
  isSecond,
  logic,
  onLogicChange,
  className,
  contentClassName,
}: LogicPickerProps) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();
  const logicOptions = getLogicOptions(labels);

  // First item shows "Where"
  if (isFirst) {
    return (
      <span
        className={cn(
          "inline-flex min-w-17 items-center justify-end pr-2 font-medium text-muted-foreground text-sm",
          className
        )}
        data-slot="dataview-logic-picker"
      >
        {labels.where}
      </span>
    );
  }

  // Third+ items show static label
  if (!isSecond) {
    return (
      <span
        className={cn(
          "inline-flex min-w-17 items-center justify-end pr-2 font-medium text-muted-foreground text-sm",
          className
        )}
        data-slot="dataview-logic-picker"
      >
        {logic === "and" ? labels.logicAnd : labels.logicOr}
      </span>
    );
  }

  const selected = logicOptions.find((opt) => opt.value === logic);

  const handleSelect = (value: string) => {
    onLogicChange(value as "and" | "or");
    setOpen(false);
  };

  // Second item shows dropdown
  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-logic-picker"
        render={
          <Button className={cn("min-w-17", className)} variant="outline" />
        }
      >
        <span>{selected?.label}</span>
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
          "cn-dataview-popup cn-dataview-popup-auto-md",
          contentClassName
        )}
      >
        <Command
          className="p-0"
          data-slot="dataview-logic-picker-content"
          value={selected?.label}
        >
          <CommandList>
            <CommandGroup>
              {logicOptions.map((option) => (
                <CommandItem
                  className="cn-dataview-popup-inner flex flex-col items-start gap-0"
                  key={option.value}
                  onSelect={() => handleSelect(option.value)}
                  value={option.label}
                >
                  <span className="font-medium">{option.label}</span>
                  <span className="text-muted-foreground text-xs">
                    {option.description}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { LogicPicker };
