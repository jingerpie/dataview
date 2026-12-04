"use client";

import type { PropertyMeta, WhereRule } from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@sparkyidea/ui/components/select";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

// ============================================================================
// Types
// ============================================================================

interface CheckboxFilterValueProps {
  /** Additional class names */
  className?: string;
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

// ============================================================================
// CheckboxBody - Inline picker content
// ============================================================================

interface CheckboxBodyProps {
  className?: string;
  onChange: (value: boolean) => void;
  value: boolean | undefined;
}

function CheckboxBody({ className, value, onChange }: CheckboxBodyProps) {
  const labels = useDataViewLabels();

  return (
    <div
      className={cn("flex flex-col gap-0.5 p-1", className)}
      data-slot="dataview-checkbox-value-editor"
    >
      <Button
        className="justify-start"
        onClick={() => onChange(true)}
        variant="ghost"
      >
        <span className="flex-1 text-left">{labels.checked}</span>
        {value === true && (
          <IconPlaceholder
            className="size-4"
            hugeicons="Tick02Icon"
            lucide="CheckIcon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
            tabler="IconCheck"
          />
        )}
      </Button>
      <Button
        className="justify-start"
        onClick={() => onChange(false)}
        variant="ghost"
      >
        <span className="flex-1 text-left">{labels.unchecked}</span>
        {value === false && (
          <IconPlaceholder
            className="size-4"
            hugeicons="Tick02Icon"
            lucide="CheckIcon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
            tabler="IconCheck"
          />
        )}
      </Button>
    </div>
  );
}

// ============================================================================
// CheckboxAdvanceFilter - Row mode (Select dropdown)
// ============================================================================

const getSelectItems = (labels: DataViewLabels) => [
  { label: labels.checked, value: "checked" },
  { label: labels.unchecked, value: "unchecked" },
];

function CheckboxAdvanceFilter({
  className,
  rule,
  onValueChange,
}: CheckboxFilterValueProps) {
  const selectValue = rule.value === false ? "unchecked" : "checked";
  const labels = useDataViewLabels();
  const selectItems = getSelectItems(labels);

  return (
    <Select
      items={selectItems}
      onValueChange={(value) => {
        if (value) {
          onValueChange(value === "checked");
        }
      }}
      value={selectValue}
    >
      <SelectTrigger className={cn("cn-dataview-popup-inner", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {selectItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

// ============================================================================
// CheckboxValueEditor - Inline editor for SimpleFilterEditor
// ============================================================================

function CheckboxValueEditor({
  className,
  rule,
  onValueChange,
}: CheckboxFilterValueProps) {
  return (
    <CheckboxBody
      className={className}
      onChange={(value) => onValueChange(value)}
      value={rule.value as boolean | undefined}
    />
  );
}

export type { CheckboxFilterValueProps };
export { CheckboxAdvanceFilter, CheckboxValueEditor };
