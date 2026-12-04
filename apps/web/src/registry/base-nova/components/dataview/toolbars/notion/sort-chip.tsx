"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useSortBuilder, useSortParams } from "@jingerpie/dataview-react";
import { SortBulkEditor } from "@/registry/base-nova/components/dataview/sort/sort-bulk-editor";
import { SortTrigger } from "@/registry/base-nova/components/dataview/sort/sort-trigger";

interface SortChipProps {
  /** Classes for the chip (the popover trigger) */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Available properties to sort by */
  properties: readonly PropertyMeta[];
}

/**
 * Sort chip that shows sort count and opens the sort builder.
 * Appearance: [↕ N sorts ▾]
 *
 * Composes SortTrigger + SortBulkEditor.
 */
function SortChip({ className, contentClassName, properties }: SortChipProps) {
  const { sort: sorts } = useSortParams();
  const { isOpen, setOpen } = useSortBuilder();

  return (
    <SortTrigger
      className={className}
      contentClassName={contentClassName}
      count={sorts.length}
      data-slot="dataview-sort-chip"
      onOpenChange={setOpen}
      open={isOpen}
      variant="count"
    >
      <SortBulkEditor
        onDeleteAll={() => setOpen(false)}
        properties={properties}
      />
    </SortTrigger>
  );
}

export { SortChip, type SortChipProps };
