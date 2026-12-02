"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@sparkyidea/ui/components/dialog";
import {
  InputGroup,
  InputGroupAddon,
} from "@sparkyidea/ui/components/input-group";
import { Command as CommandPrimitive } from "cmdk";
import { CheckIcon, SearchIcon, XIcon } from "lucide-react";
import type * as React from "react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/base-nova/ui/dataview-button";

function Command({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      className={cn(
        "cn-command flex size-full flex-col overflow-hidden",
        className
      )}
      data-slot="command"
      {...props}
    />
  );
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string;
  description?: string;
  className?: string;
  showCloseButton?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Dialog {...props}>
      <DialogHeader className="sr-only">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <DialogContent
        className={cn(
          "cn-command-dialog top-1/3 translate-y-0 overflow-hidden p-0",
          className
        )}
        showCloseButton={showCloseButton}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}

function CommandInput({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div className="p-1.5 pb-1" data-slot="command-input-wrapper">
      <InputGroup className="cn-command-input-group">
        <CommandPrimitive.Input
          className={cn(
            "cn-command-input outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          data-slot="input-group-control"
          {...props}
        />
        <InputGroupAddon>
          <SearchIcon className="cn-command-input-icon" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      className={cn(
        "cn-command-list no-scrollbar overflow-y-auto overflow-x-hidden",
        className
      )}
      data-slot="command-list"
      {...props}
    />
  );
}

function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      className={cn("cn-command-empty", className)}
      data-slot="command-empty"
      {...props}
    />
  );
}

function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      className={cn("cn-command-group", className)}
      data-slot="command-group"
      {...props}
    />
  );
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      className={cn("cn-command-separator", className)}
      data-slot="command-separator"
      {...props}
    />
  );
}

function CommandItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      className={cn(
        "cn-command-item group/command-item data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className
      )}
      data-slot="command-item"
      {...props}
    >
      {children}
      <CheckIcon className="ml-auto hidden group-data-[checked=true]/command-item:block" />
    </CommandPrimitive.Item>
  );
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("cn-command-shortcut", className)}
      data-slot="command-shortcut"
      {...props}
    />
  );
}

function CommandChips({
  className,
  children,
  onClearAll,
  showClearAll = true,
  clearAllLabel = "Clear all",
  ...props
}: React.ComponentPropsWithRef<"div"> & {
  onClearAll?: () => void;
  showClearAll?: boolean;
  /** Accessible name for the clear-all button */
  clearAllLabel?: string;
}) {
  return (
    <div className="p-1.5 pb-1" data-slot="command-chips-wrapper">
      <div
        className={cn(
          "cn-dataview-command-chips flex items-start justify-between text-sm shadow-none transition-colors has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3",
          className
        )}
        data-slot="command-chips"
        {...props}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {children}
        </div>
        {showClearAll && onClearAll && (
          <Button
            aria-label={clearAllLabel}
            className="size-5.5 text-muted-foreground"
            data-slot="command-chips-clear"
            onClick={onClearAll}
            variant="ghost"
          >
            <XIcon className="size-3.5" />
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
  removeLabel = "Remove",
  ...props
}: React.ComponentPropsWithRef<"div"> & {
  showRemove?: boolean;
  onRemove?: () => void;
  disabled?: boolean;
  /** Accessible name for the remove button */
  removeLabel?: string;
}) {
  return (
    <div
      className={cn(
        "cn-dataview-command-chip flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 whitespace-nowrap bg-muted px-1.5 font-medium text-foreground text-xs has-data-[slot=command-chip-remove]:pr-0 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      data-disabled={disabled || undefined}
      data-slot="command-chip"
      {...props}
    >
      {children}
      {showRemove && (
        <Button
          aria-label={removeLabel}
          className="-ml-1 opacity-50 hover:opacity-100"
          data-slot="command-chip-remove"
          disabled={disabled}
          onClick={onRemove}
          size="icon-xs"
          variant="ghost"
        >
          <XIcon className="pointer-events-none" />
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

function useCommandAnchor() {
  return useRef<HTMLDivElement | null>(null);
}

export {
  Command,
  CommandChip,
  CommandChips,
  CommandChipsInput,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  useCommandAnchor,
};
