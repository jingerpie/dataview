"use client";

import type { PropertyMeta, WhereRule } from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { CheckIcon } from "lucide-react";
import { Button } from "@/registry/base-nova/ui/dataview-button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/base-nova/ui/dataview-select";

// ============================================================================
// Types
// ============================================================================

interface CheckboxFilterValueProps {
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

// ============================================================================
// CheckboxBody - Inline picker content
// ============================================================================

interface CheckboxBodyProps {
  onChange: (value: boolean) => void;
  value: boolean | undefined;
}

function CheckboxBody({ value, onChange }: CheckboxBodyProps) {
  const labels = useDataViewLabels();

  return (
    <div className="flex flex-col gap-0.5 p-1">
      <Button
        className="justify-start"
        onClick={() => onChange(true)}
        variant="ghost"
      >
        <span className="flex-1 text-left">{labels.checked}</span>
        {value === true && <CheckIcon className="size-4" />}
      </Button>
      <Button
        className="justify-start"
        onClick={() => onChange(false)}
        variant="ghost"
      >
        <span className="flex-1 text-left">{labels.unchecked}</span>
        {value === false && <CheckIcon className="size-4" />}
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
      <SelectTrigger>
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
  rule,
  onValueChange,
}: CheckboxFilterValueProps) {
  return (
    <CheckboxBody
      onChange={(value) => onValueChange(value)}
      value={rule.value as boolean | undefined}
    />
  );
}

export type { CheckboxFilterValueProps };
export { CheckboxAdvanceFilter, CheckboxValueEditor };
