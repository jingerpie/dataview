"use client";

import type { PropertyMeta, WhereExpression } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { Separator } from "@sparkyidea/ui/components/separator";
import { cn } from "@/lib/utils";
import { FilterGroup } from "@/registry/base-nova/components/dataview/filter/advanced-filter-group";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface AdvancedFilterEditorProps {
  /** Additional class names */
  className?: string;
  /** The compound filter (AND/OR group) */
  filter: WhereExpression;
  /** Callback when delete all is clicked */
  onDeleteAll?: () => void;
  /** Callback when filter changes */
  onFilterChange: (filter: WhereExpression) => void;
  /** Available properties */
  properties: readonly PropertyMeta[];
}

/**
 * Advanced filter editor - popover content for managing nested filter groups.
 *
 * Structure:
 * - FilterGroup (recursive AND/OR groups)
 * - Delete filter button
 *
 * Used inside AdvancedFilterChip's popover content.
 */
function AdvancedFilterEditor({
  className,
  filter,
  properties,
  onFilterChange,
  onDeleteAll,
}: AdvancedFilterEditorProps) {
  const labels = useDataViewLabels();
  const handleDeleteFilter = () => {
    onDeleteAll?.();
  };

  return (
    <div
      className={cn("flex flex-col gap-1 p-1", className)}
      data-slot="dataview-advanced-filter-editor"
    >
      {/* Filter Content */}
      <FilterGroup
        filter={filter}
        isFirst={true}
        level={0}
        onChange={onFilterChange}
        onRemove={handleDeleteFilter}
        properties={properties}
      />

      <Separator />

      {/* Delete Filter */}
      <Button
        className="justify-start text-destructive hover:bg-destructive/10 hover:text-destructive aria-expanded:bg-destructive/10 aria-expanded:text-destructive dark:aria-expanded:bg-destructive/20 dark:hover:bg-destructive/20"
        onClick={handleDeleteFilter}
        variant="ghost"
      >
        <IconPlaceholder
          hugeicons="Delete01Icon"
          lucide="TrashIcon"
          phosphor="TrashSimpleIcon"
          remixicon="RiDeleteBin2Line"
          tabler="IconTrash"
        />
        <span>{labels.deleteFilter}</span>
      </Button>
    </div>
  );
}

export { AdvancedFilterEditor, type AdvancedFilterEditorProps };
