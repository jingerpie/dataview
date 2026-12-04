"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { PropertyMeta, SortQuery } from "@jingerpie/dataview-core";
import { useDataViewLabels, useSortParams } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";
import { DirectionPicker } from "@/registry/base-nova/components/dataview/sort/direction-picker";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SortEditorProps {
  /** Additional class names */
  className?: string;
  /** Classes for the property picker popover content */
  contentClassName?: string;
  /** Whether to enable drag-and-drop (default: true) */
  draggable?: boolean;
  /** Additional callback after removing this sort rule */
  onRemove?: () => void;
  /** Additional callback after sort rule changes */
  onUpdate?: (updates: Partial<SortQuery>) => void;
  /** All available properties (for property picker dropdown) */
  properties: readonly PropertyMeta[];
  /** The sort rule */
  sort: SortQuery;
}

/**
 * Editor for a single sort rule.
 *
 * Handles remove and update internally via useSortParams.
 * Callbacks are for additional actions only.
 *
 * Displays:
 * - Drag handle (when draggable=true)
 * - Property dropdown
 * - Direction dropdown (Ascending/Descending)
 * - Remove button
 */
function SortEditor({
  sort,
  properties,
  onUpdate,
  onRemove,
  draggable = true,
  className,
  contentClassName,
}: SortEditorProps) {
  const { updateSort, removeSort } = useSortParams();
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();

  const property = properties.find((p) => String(p.id) === sort.property);

  const handleUpdate = useCallback(
    (updates: Partial<SortQuery>) => {
      updateSort(sort.property, updates);
      onUpdate?.(updates);
    },
    [sort.property, updateSort, onUpdate]
  );

  const handleRemove = useCallback(() => {
    removeSort(sort.property);
    onRemove?.();
  }, [sort.property, removeSort, onRemove]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sort.property,
    disabled: !draggable,
  });

  const style = draggable
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
      }
    : undefined;

  return (
    <div
      className={cn(
        "flex items-center gap-1",
        isDragging && "opacity-50",
        className
      )}
      data-slot="dataview-sort-editor"
      ref={draggable ? setNodeRef : undefined}
      style={style}
    >
      {/* Drag Handle */}
      {draggable && (
        <Button
          aria-label={labels.dragToReorder}
          className="cursor-grab touch-none"
          size="icon-xs"
          variant="ghost"
          {...attributes}
          {...listeners}
        >
          <IconPlaceholder
            className="text-muted-foreground"
            hugeicons="DragDropVerticalIcon"
            lucide="GripVerticalIcon"
            phosphor="DotsSixVerticalIcon"
            remixicon="RiDraggable"
            tabler="IconGripVertical"
          />
        </Button>
      )}

      <div className="flex flex-1 items-center gap-2">
        {/* Property Selector */}
        <Popover onOpenChange={setOpen} open={open}>
          <PopoverTrigger
            data-slot="dataview-sort-editor-property"
            render={<Button variant="outline" />}
          >
            {property && <PropertyIcon type={property.type} />}
            <span className="truncate">
              {property?.name ?? property?.id ?? sort.property}
            </span>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className={cn(
              "cn-dataview-popup cn-dataview-popup-md",
              contentClassName
            )}
          >
            <Command
              className="p-0"
              data-slot="dataview-sort-editor-property-picker"
            >
              <CommandInput placeholder={labels.searchFields} />
              <CommandEmpty>{labels.noFields}</CommandEmpty>
              <CommandList>
                <CommandGroup>
                  {properties.map((prop) => (
                    <CommandItem
                      className="cn-dataview-popup-inner"
                      data-checked={prop.id === sort.property}
                      key={String(prop.id)}
                      onSelect={() => {
                        handleUpdate({ property: String(prop.id) });
                        setOpen(false);
                      }}
                      value={String(prop.name ?? prop.id)}
                    >
                      <PropertyIcon type={prop.type} />
                      <span className="truncate">{prop.name ?? prop.id}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Direction Picker */}
        <DirectionPicker
          onValueChange={(direction) => handleUpdate({ direction })}
          value={sort.direction}
        />
      </div>

      {/* Remove Button */}
      <Button
        aria-label={labels.removeSort}
        onClick={handleRemove}
        size="icon-xs"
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
    </div>
  );
}

export { SortEditor, type SortEditorProps };
