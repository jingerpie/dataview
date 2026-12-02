"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Command as CommandPrimitive } from "cmdk";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

/**
 * Chip input for a stock `Command`: selected values render as chips next to
 * the search input. Use in place of `CommandInput`.
 */
function CommandChips({
  className,
  children,
  onClearAll,
  showClearAll = true,
  clearAllLabel,
  ...props
}: React.ComponentPropsWithRef<"div"> & {
  onClearAll?: () => void;
  showClearAll?: boolean;
  /** Accessible name for the clear-all button (default: `labels.clearAll`) */
  clearAllLabel?: string;
}) {
  const labels = useDataViewLabels();
  return (
    <div
      className="cn-dataview-popup-inset"
      data-slot="dataview-command-chips-wrapper"
    >
      <div
        className={cn(
          "cn-dataview-command-chips cn-dataview-popup-inner flex items-start justify-between text-sm shadow-none transition-colors has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3",
          className
        )}
        data-slot="dataview-command-chips"
        {...props}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {children}
        </div>
        {showClearAll && onClearAll && (
          <Button
            aria-label={clearAllLabel ?? labels.clearAll}
            className="size-5.5 text-muted-foreground"
            data-slot="dataview-command-chips-clear"
            onClick={onClearAll}
            variant="ghost"
          >
            <IconPlaceholder
              className="size-3.5"
              hugeicons="Cancel01Icon"
              lucide="XIcon"
              phosphor="XIcon"
              remixicon="RiCloseLine"
              tabler="IconX"
            />
          </Button>
        )}
      </div>
    </div>
  );
}

function CommandChip({
  className,
  children,
  showRemove = true,
  onRemove,
  disabled,
  removeLabel,
  ...props
}: React.ComponentPropsWithRef<"div"> & {
  showRemove?: boolean;
  onRemove?: () => void;
  disabled?: boolean;
  /** Accessible name for the remove button (default: `labels.remove`) */
  removeLabel?: string;
}) {
  const labels = useDataViewLabels();
  return (
    <div
      className={cn(
        "cn-dataview-popup-inner flex h-5.5 w-fit items-center justify-center gap-1 whitespace-nowrap bg-muted px-1.5 font-medium text-foreground text-xs has-data-[slot=dataview-command-chip-remove]:pr-0 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      data-disabled={disabled || undefined}
      data-slot="dataview-command-chip"
      {...props}
    >
      {children}
      {showRemove && (
        <Button
          aria-label={removeLabel ?? labels.remove}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="dataview-command-chip-remove"
          disabled={disabled}
          onClick={onRemove}
          size="icon-xs"
          variant="ghost"
        >
          <IconPlaceholder
            className="pointer-events-none"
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

function CommandChipsInput({
  className,
  autoFocus = true,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <CommandPrimitive.Input
      autoFocus={autoFocus}
      className={cn("min-w-16 flex-1 outline-none", className)}
      data-slot="input-group-control"
      {...props}
    />
  );
}

export { CommandChip, CommandChips, CommandChipsInput };
