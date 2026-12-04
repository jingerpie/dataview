"use client";

import {
  type PropertyMeta,
  parseTextFilterInput,
  toTextFilterDisplayValue,
  type WhereRule,
} from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useDebouncedCallback,
  useSyncedInputValue,
} from "@jingerpie/dataview-react";
import { Input } from "@sparkyidea/ui/components/input";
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
  // Debounced (matches tablecn - no flush on blur)
  const debouncedOnChange = useDebouncedCallback(
    onChange,
    FILTER_INPUT_DEBOUNCE_MS
  );
  const [localValue, setLocalValue] = useSyncedInputValue(
    value,
    debouncedOnChange
  );

  return (
    <Input
      className={cn("cn-dataview-popup-inner", className)}
      data-slot={dataSlot}
      inputMode={inputMode}
      onChange={(e) => setLocalValue(e.target.value)}
      placeholder={placeholder}
      type={type}
      value={localValue}
    />
  );
}

/** Report parsed input; unparseable number input is ignored. */
function reportInput(
  property: PropertyMeta,
  input: string,
  onValueChange: (value: unknown) => void
) {
  const parsed = parseTextFilterInput(property, input);
  if (parsed) {
    onValueChange(parsed.value);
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
  const labels = useDataViewLabels();
  const displayValue = toTextFilterDisplayValue(property, rule.value);

  return (
    <DebouncedTextInput
      className={cn("h-8", className)}
      data-slot="dataview-text-advance-filter"
      inputMode={isNumber ? "numeric" : undefined}
      onChange={(value) => reportInput(property, value, onValueChange)}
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
  const labels = useDataViewLabels();
  const displayValue = toTextFilterDisplayValue(property, rule.value);

  return (
    <div
      className={cn("p-1", className)}
      data-slot="dataview-text-value-editor"
    >
      <DebouncedTextInput
        className="h-8"
        inputMode={isNumber ? "numeric" : undefined}
        onChange={(value) => reportInput(property, value, onValueChange)}
        placeholder={labels.enterValue}
        type={isNumber ? "number" : "text"}
        value={displayValue}
      />
    </div>
  );
}

export type { TextFilterValueProps };
export { DebouncedTextInput, TextAdvanceFilter, TextValueEditor };
