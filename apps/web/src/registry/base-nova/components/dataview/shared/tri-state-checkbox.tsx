"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Checkbox with an indeterminate (minus) state, for "select all" rows.
 * Use the stock `Checkbox` when two states are enough.
 */
function TriStateCheckbox({
  className,
  ...props
}: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        "cn-checkbox group/checkbox peer relative shrink-0 outline-none after:absolute after:-inset-x-3 after:-inset-y-2 disabled:cursor-not-allowed disabled:opacity-50 data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground dark:data-indeterminate:bg-primary",
        className
      )}
      data-slot="dataview-tri-state-checkbox"
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="cn-checkbox-indicator grid place-content-center text-current transition-none"
        data-slot="dataview-tri-state-checkbox-indicator"
        keepMounted
      >
        <CheckIcon className="hidden group-data-checked/checkbox:block" />
        <MinusIcon className="hidden group-data-indeterminate/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { TriStateCheckbox };
