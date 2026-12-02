"use client";

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useDataViewLabels, useSortParams } from "@jingerpie/dataview-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useCallback, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { SortEditor } from "@/registry/base-nova/components/dataview/sort/sort-editor";
import { SortPicker } from "@/registry/base-nova/components/dataview/sort/sort-picker";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SortBulkEditorProps {
  /** Additional class names */
  className?: string;
  /** Classes for the add-sort popover content */
  contentClassName?: string;
  /** Additional callback after delete all (e.g., close popover) */
  onDeleteAll?: () => void;
  /** Available properties to sort by */
  properties: readonly PropertyMeta[];
}

/**
 * Bulk editor for managing multiple sort rules.
 *
 * Shows list of SortEditors with DnD, Add button (popover), and Delete all.
 * Uses Command for consistent UI.
 */
function SortBulkEditor({
  className,
  contentClassName,
  properties,
  onDeleteAll,
}: SortBulkEditorProps) {
  const { sort: sorts, setSort, clearSort } = useSortParams();
  const [pickerOpen, setPickerOpen] = useState(false);
  const labels = useDataViewLabels();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortIds = useMemo(() => sorts.map((s) => s.property), [sorts]);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (over && active.id !== over.id) {
        const oldIndex = sorts.findIndex((s) => s.property === active.id);
        const newIndex = sorts.findIndex((s) => s.property === over.id);
        setSort(arrayMove(sorts, oldIndex, newIndex));
      }
    },
    [sorts, setSort]
  );

  const handleDeleteAll = useCallback(() => {
    clearSort();
    onDeleteAll?.();
  }, [clearSort, onDeleteAll]);

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-sort-bulk-editor"
    >
      <CommandList>
        {/* Sort list with DnD */}
        <CommandGroup>
          <DndContext
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            sensors={sensors}
          >
            <SortableContext
              items={sortIds}
              strategy={verticalListSortingStrategy}
            >
              <div
                className="flex flex-col gap-2 py-1"
                data-slot="dataview-sort-bulk-editor-list"
              >
                {sorts.map((sort) => (
                  <SortEditor
                    key={sort.property}
                    properties={properties}
                    sort={sort}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </CommandGroup>

        {/* Actions */}
        <CommandGroup>
          <Popover onOpenChange={setPickerOpen} open={pickerOpen}>
            <PopoverTrigger
              nativeButton={false}
              render={
                <CommandItem
                  className="cn-dataview-popup-inner"
                  onSelect={() => setPickerOpen((prev) => !prev)}
                  value="add-sort"
                />
              }
            >
              <IconPlaceholder
                hugeicons="PlusSignIcon"
                lucide="PlusIcon"
                phosphor="PlusIcon"
                remixicon="RiAddLine"
                tabler="IconPlus"
              />
              <span>{labels.addSort}</span>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className={cn(
                "cn-dataview-popup cn-dataview-popup-lg",
                contentClassName
              )}
            >
              <SortPicker
                onAddSort={() => setPickerOpen(false)}
                properties={properties}
              />
            </PopoverContent>
          </Popover>
          <CommandItem
            className="cn-dataview-popup-inner text-destructive"
            onSelect={handleDeleteAll}
          >
            <IconPlaceholder
              hugeicons="Delete02Icon"
              lucide="Trash2Icon"
              phosphor="TrashIcon"
              remixicon="RiDeleteBinLine"
              tabler="IconTrash"
            />
            <span>{labels.deleteSort}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { SortBulkEditor, type SortBulkEditorProps };
