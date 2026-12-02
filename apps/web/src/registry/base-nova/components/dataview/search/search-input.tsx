"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Input } from "@sparkyidea/ui/components/input";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SearchInputProps {
  /** Additional class names */
  className?: string;
  /** Callback when search value changes - called immediately on every keystroke */
  onChange: (value: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Current search value (from parent state) */
  value: string;
  /**
   * Trigger variant (for collapsed state):
   * - `default` - Icon + text, outline button
   * - `icon` - Icon only, ghost button
   */
  variant?: "default" | "icon";
}

/**
 * Expandable search input with local state for responsive typing.
 *
 * Architecture (following tablecn pattern):
 * - Maintains local state for immediate input feedback
 * - Calls onChange immediately on every keystroke (parent handles debouncing)
 * - Only syncs from parent value on "external" changes (navigation, clear from outside)
 *   not on changes triggered by this component's own typing
 */
export function SearchInput({
  value,
  onChange,
  placeholder,
  className,
  variant = "default",
}: SearchInputProps) {
  const labels = useDataViewLabels();
  const [expanded, setExpanded] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  // Track if we're the source of the change to prevent feedback loop
  const isInternalChange = useRef(false);

  // Sync from parent value only on external changes (navigation, programmatic updates)
  // Skip sync if we triggered the change ourselves
  useEffect(() => {
    if (!isInternalChange.current) {
      setLocalValue(value);
    }
    isInternalChange.current = false;
  }, [value]);

  // Auto-expand when value exists
  useEffect(() => {
    if (value && !expanded) {
      setExpanded(true);
    }
  }, [value, expanded]);

  // Focus input when expanded
  useEffect(() => {
    if (expanded) {
      inputRef.current?.focus();
    }
  }, [expanded]);

  const handleExpand = () => {
    setExpanded(true);
  };

  const handleChange = (newValue: string) => {
    setLocalValue(newValue);
    isInternalChange.current = true;
    onChange(newValue);
  };

  const handleClear = () => {
    setLocalValue("");
    isInternalChange.current = true;
    onChange("");
    inputRef.current?.focus();
  };

  const handleBlur = () => {
    // Collapse only if empty
    if (!localValue) {
      setExpanded(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      if (localValue) {
        handleClear();
      } else {
        setExpanded(false);
        inputRef.current?.blur();
      }
    }
  };

  // Collapsed state - trigger button
  if (!expanded) {
    return variant === "icon" ? (
      <Button
        aria-label={labels.openSearch}
        className={className}
        data-slot="dataview-search"
        onClick={handleExpand}
        size="icon"
        variant="ghost"
      >
        <IconPlaceholder
          className="size-4"
          hugeicons="Search01Icon"
          lucide="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          tabler="IconSearch"
        />
      </Button>
    ) : (
      <Button
        aria-label={labels.openSearch}
        className={className}
        data-slot="dataview-search"
        onClick={handleExpand}
        variant="outline"
      >
        <IconPlaceholder
          className="size-4"
          hugeicons="Search01Icon"
          lucide="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          tabler="IconSearch"
        />
        <span>{labels.search}</span>
      </Button>
    );
  }

  // Expanded state - input with icon
  return (
    <div
      className={cn(
        "relative flex items-center",
        "fade-in slide-in-from-right-2 w-50 animate-in duration-200",
        className
      )}
      data-slot="dataview-search"
    >
      <IconPlaceholder
        className="absolute left-2.5 size-4 text-muted-foreground"
        hugeicons="Search01Icon"
        lucide="SearchIcon"
        phosphor="MagnifyingGlassIcon"
        remixicon="RiSearchLine"
        tabler="IconSearch"
      />
      <Input
        className="h-8 pr-8 pl-8"
        onBlur={handleBlur}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? labels.searchPlaceholder}
        ref={inputRef}
        type="text"
        value={localValue}
      />
      {localValue && (
        <Button
          aria-label={labels.clearSearch}
          className="absolute right-1"
          onClick={handleClear}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <IconPlaceholder
            hugeicons="Cancel01Icon"
            lucide="XIcon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
            tabler="IconX"
          />
        </Button>
      )}
    </div>
  );
}

export type { SearchInputProps };
