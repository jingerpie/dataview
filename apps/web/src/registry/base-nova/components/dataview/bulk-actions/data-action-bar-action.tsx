"use client";

import { Button } from "@sparkyidea/ui/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@sparkyidea/ui/components/tooltip";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

type DataActionBarActionProps = ComponentProps<typeof Button> & {
  /**
   * Tooltip text to display on hover
   */
  tooltip?: string;

  /**
   * Whether the action is pending/loading
   * Shows a spinner when true
   */
  isPending?: boolean;
};

/**
 * DataActionBarAction - Action button for bulk operations
 * Displays loading spinner when pending
 * Optional tooltip support
 */
export function DataActionBarAction({
  size = "sm",
  tooltip,
  isPending,
  disabled,
  className,
  children,
  ...props
}: DataActionBarActionProps) {
  const trigger = (
    <Button
      className={cn(className)}
      data-slot="dataview-action-bar-action"
      disabled={disabled || isPending}
      size={size}
      variant="outline"
      {...props}
    >
      {isPending ? (
        <IconPlaceholder
          className="animate-spin"
          hugeicons="Loading03Icon"
          lucide="LoaderIcon"
          phosphor="SpinnerIcon"
          remixicon="RiLoader4Line"
          tabler="IconLoader"
        />
      ) : (
        children
      )}
    </Button>
  );

  if (!tooltip) {
    return trigger;
  }

  return (
    <Tooltip>
      <TooltipTrigger data-slot="dataview-action-bar-action" render={trigger} />
      <TooltipContent sideOffset={6}>{tooltip}</TooltipContent>
    </Tooltip>
  );
}
