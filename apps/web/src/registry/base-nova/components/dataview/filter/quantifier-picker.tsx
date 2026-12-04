"use client";

import type { Quantifier } from "@jingerpie/dataview-core";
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

const getQuantifierOptions = (
  labels: DataViewLabels
): { label: string; value: Quantifier }[] => [
  { label: labels.quantifierAny, value: "any" },
  { label: labels.quantifierNone, value: "none" },
  { label: labels.quantifierEvery, value: "every" },
];

interface QuantifierPickerProps {
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Inline style (no border, transparent) for filter chips */
  inline?: boolean;
  onQuantifierChange: (quantifier: Quantifier) => void;
  quantifier: Quantifier;
}

function QuantifierPicker({
  quantifier,
  onQuantifierChange,
  inline,
  className,
  contentClassName,
}: QuantifierPickerProps) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();
  const quantifierOptions = getQuantifierOptions(labels);
  const selected = quantifierOptions.find((o) => o.value === quantifier);

  const handleSelect = (value: Quantifier) => {
    onQuantifierChange(value);
    setOpen(false);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-quantifier-picker"
        render={
          <Button
            className={cn(className)}
            size={inline ? "sm" : "default"}
            variant={inline ? "ghost" : "outline"}
          />
        }
      >
        <span>{selected?.label ?? quantifier}</span>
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
          "cn-dataview-popup cn-dataview-popup-auto-2xs",
          contentClassName
        )}
      >
        <Command
          className="p-0"
          data-slot="dataview-quantifier-picker-content"
          value={selected?.label}
        >
          <CommandList>
            <CommandGroup>
              {quantifierOptions.map((option) => (
                <CommandItem
                  className="cn-dataview-popup-inner"
                  key={option.value}
                  onSelect={() => handleSelect(option.value)}
                  value={option.label}
                >
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export type { QuantifierPickerProps };
export { QuantifierPicker };
