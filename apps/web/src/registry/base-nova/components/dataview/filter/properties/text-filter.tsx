"use client";

import type {
  NumberConfig,
  PropertyMeta,
  WhereRule,
} from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useDebouncedCallback,
} from "@jingerpie/dataview-react";
import { Input } from "@sparkyidea/ui/components/input";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const FILTER_INPUT_DEBOUNCE_MS = 300;

// ============================================================================
// Types
// ============================================================================

interface TextFilterValueProps {
  /** Additional class names */
  className?: string;
  onValueChange: (value: unknown) => void;
  property: PropertyMeta;
  rule: WhereRule;
}

// ============================================================================
// DebouncedTextInput - Shared debounced input component
// ============================================================================

interface DebouncedTextInputProps {
  className?: string;
  "data-slot"?: string;
  inputMode?: "numeric";
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "number";
  value: string;
}

function DebouncedTextInput({
  value,
  onChange,
  type = "text",
  inputMode,
  placeholder,
  className,
  "data-slot": dataSlot = "dataview-debounced-text-input",
}: DebouncedTextInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const isInternalChange = useRef(false);

  // Debounced callback (matches tablecn - no flush on blur)
  const debouncedOnChange = useDebouncedCallback((newValue: string) => {
    onChange(newValue);
  }, FILTER_INPUT_DEBOUNCE_MS);

  // Sync from parent only on external changes
  useEffect(() => {
    if (!isInternalChange.current) {
      setLocalValue(value);
    }
    isInternalChange.current = false;
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    isInternalChange.current = true;
    debouncedOnChange(newValue);
  };

  return (
    <Input
      className={cn("cn-dataview-popup-inner", className)}
      data-slot={dataSlot}
      inputMode={inputMode}
      onChange={handleChange}
      placeholder={placeholder}
      type={type}
      value={localValue}
    />
  );
}

// ============================================================================
// Scale helpers for cents → dollars (or other unit conversions)
// ============================================================================

function getScale(property: PropertyMeta): number {
  if (property.type !== "number") {
    return 1;
  }
  return (property.config as NumberConfig | undefined)?.scale ?? 1;
}

/** Convert stored value to display value (e.g. 1299 → "12.99" when scale=100) */
function toDisplayValue(value: unknown, scale: number): string {
  if (value == null) {
    return "";
  }
  if (scale !== 1) {
    return String(Number(value) / scale);
  }
  return String(value);
}

/** Convert user input to stored value (e.g. "12.99" → 1299 when scale=100) */
function toStoredValue(
  input: string,
  scale: number,
  onValueChange: (value: unknown) => void
) {
  if (input === "") {
    onValueChange(undefined);
    return;
  }
  const num = Number(input);
  if (Number.isNaN(num)) {
    return;
  }
  if (scale === 1) {
    onValueChange(num);
  } else {
    onValueChange(Math.round(num * scale));
  }
}

// ============================================================================
// TextAdvanceFilter - Row mode (inline DebouncedTextInput)
// ============================================================================

function TextAdvanceFilter({
  className,
  rule,
  property,
  onValueChange,
}: TextFilterValueProps) {
  const isNumber = property.type === "number";
  const scale = getScale(property);
  const labels = useDataViewLabels();
  const displayValue = isNumber
    ? toDisplayValue(rule.value, scale)
    : String(rule.value ?? "");

  return (
    <DebouncedTextInput
      className={cn("h-8", className)}
      data-slot="dataview-text-advance-filter"
      inputMode={isNumber ? "numeric" : undefined}
      onChange={(value) =>
        isNumber
          ? toStoredValue(value, scale, onValueChange)
          : onValueChange(value || undefined)
      }
      placeholder={labels.enterValue}
      type={isNumber ? "number" : "text"}
      value={displayValue}
    />
  );
}

// ============================================================================
// TextValueEditor - Inline editor for SimpleFilterEditor
// ============================================================================

function TextValueEditor({
  className,
  rule,
  property,
  onValueChange,
}: TextFilterValueProps) {
  const isNumber = property.type === "number";
  const scale = getScale(property);
  const labels = useDataViewLabels();
  const displayValue = isNumber
    ? toDisplayValue(rule.value, scale)
    : String(rule.value ?? "");

  return (
    <div
      className={cn("p-1", className)}
      data-slot="dataview-text-value-editor"
    >
      <DebouncedTextInput
        className="h-8"
        inputMode={isNumber ? "numeric" : undefined}
        onChange={(value) =>
          isNumber
            ? toStoredValue(value, scale, onValueChange)
            : onValueChange(value || undefined)
        }
        placeholder={labels.enterValue}
        type={isNumber ? "number" : "text"}
        value={displayValue}
      />
    </div>
  );
}

export type { TextFilterValueProps };
export { DebouncedTextInput, TextAdvanceFilter, TextValueEditor };
