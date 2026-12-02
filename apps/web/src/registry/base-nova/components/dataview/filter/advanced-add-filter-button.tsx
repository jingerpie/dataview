"use client";

import type { PropertyMeta, WhereRule } from "@jingerpie/dataview-core";
import { createRuleFromProperty } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@sparkyidea/ui/components/dropdown-menu";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface AddFilterButtonProps {
  /** Whether adding a group is allowed (false at max depth) */
  canAddGroup: boolean;
  /** Additional class names */
  className?: string;
  /** Callback when a new group is added */
  onAddGroup: () => void;
  /** Callback when a new rule is added */
  onAddRule: (rule: WhereRule) => void;
  /** Available properties to filter on */
  properties: readonly PropertyMeta[];
}

/**
 * Button to add a new filter rule or group.
 *
 * - "Add filter rule" immediately creates a rule with the first property
 * - "Add filter group" creates a nested AND group
 * - User can change property afterward using PropertySelect in FilterRule
 */
export function AddFilterButton({
  properties,
  canAddGroup,
  onAddRule,
  onAddGroup,
  className,
}: AddFilterButtonProps) {
  const labels = useDataViewLabels();

  // Create rule with first filterable property as default
  const handleAddRule = () => {
    const firstProperty = properties.find(
      (p) =>
        p.type !== "formula" && p.type !== "button" && p.enableFilter !== false
    );
    if (!firstProperty) {
      return;
    }

    onAddRule(createRuleFromProperty(firstProperty));
  };

  // When can add group, show dropdown with two options
  if (canAddGroup) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          data-slot="dataview-add-filter-button"
          render={
            <Button
              className={cn(
                className,
                "text-muted-foreground hover:text-muted-foreground aria-expanded:text-muted-foreground"
              )}
              variant="ghost"
            >
              <IconPlaceholder
                hugeicons="PlusSignIcon"
                lucide="PlusIcon"
                phosphor="PlusIcon"
                remixicon="RiAddLine"
                tabler="IconPlus"
              />
              <span>{labels.addFilterRule}</span>
              <IconPlaceholder
                hugeicons="ArrowDown01Icon"
                lucide="ChevronDownIcon"
                phosphor="CaretDownIcon"
                remixicon="RiArrowDownSLine"
                tabler="IconChevronDown"
              />
            </Button>
          }
        />
        <DropdownMenuContent align="start" className="w-auto">
          <DropdownMenuItem onClick={handleAddRule}>
            <IconPlaceholder
              className="size-4"
              hugeicons="PlusSignIcon"
              lucide="PlusIcon"
              phosphor="PlusIcon"
              remixicon="RiAddLine"
              tabler="IconPlus"
            />
            <span>{labels.addFilterRule}</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={onAddGroup}>
            <IconPlaceholder
              className="size-4"
              hugeicons="Copy02Icon"
              lucide="CopyPlusIcon"
              phosphor="CopySimpleIcon"
              remixicon="RiFileCopy2Line"
              tabler="IconCopyPlus"
            />
            <div className="flex flex-col">
              <span>{labels.addFilterGroup}</span>
              <span className="text-muted-foreground text-xs">
                {labels.addFilterGroupDescription}
              </span>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // At max depth, just a simple button (no dropdown needed)
  return (
    <Button
      className={cn(
        className,
        "text-muted-foreground hover:text-muted-foreground aria-expanded:text-muted-foreground"
      )}
      data-slot="dataview-add-filter-button"
      onClick={handleAddRule}
      variant="ghost"
    >
      <IconPlaceholder
        hugeicons="PlusSignIcon"
        lucide="PlusIcon"
        phosphor="PlusIcon"
        remixicon="RiAddLine"
        tabler="IconPlus"
      />
      <span>{labels.addFilterRule}</span>
    </Button>
  );
}

export type { AddFilterButtonProps };
