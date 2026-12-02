"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { isWhereRule, type WhereRule } from "@jingerpie/dataview-core";
import { useDataViewLabels, useFilterParams } from "@jingerpie/dataview-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useCallback, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { SimpleFilterEditor } from "@/registry/base-nova/components/dataview/filter/simple-filter-editor";
import { SimpleFilterPicker } from "@/registry/base-nova/components/dataview/filter/simple-filter-picker";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

interface FilterBulkEditorProps {
  /** Additional class names */
  className?: string;
  /** Classes for the popover content of the filter editor and picker */
  contentClassName?: string;
  /** Additional callback after delete all */
  onDeleteAll?: () => void;
  /** Available properties to filter by */
  properties: readonly PropertyMeta[];
}

/**
 * Bulk editor for managing multiple filter rules.
 *
 * Shows list of active filters with property icon/name,
 * clicking opens a local popover with SimpleFilterEditor.
 * Uses Command for consistent UI.
 */
function FilterBulkEditor({
  className,
  contentClassName,
  properties,
  onDeleteAll,
}: FilterBulkEditorProps) {
  const { filter, setFilter, clearFilter } = useFilterParams();
  const labels = useDataViewLabels();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(
    null
  );

  // Get simple filter rules (WhereRule at root level)
  const simpleFilters = useMemo(() => {
    if (!filter) {
      return [];
    }
    return filter
      .map((node, index) => ({ node, index }))
      .filter((item): item is { node: WhereRule; index: number } =>
        isWhereRule(item.node)
      );
  }, [filter]);

  const handleDeleteAll = () => {
    clearFilter();
    onDeleteAll?.();
  };

  const handleRuleChange = useCallback(
    (propertyId: string, updatedRule: WhereRule) => {
      if (!filter) {
        return;
      }
      const newFilter = filter.map((node) => {
        if (isWhereRule(node) && node.property === propertyId) {
          return updatedRule;
        }
        return node;
      });
      setFilter(newFilter);
    },
    [filter, setFilter]
  );

  const handleFilterAdded = (property: PropertyMeta) => {
    setPickerOpen(false);
    // Open the editor for the newly added filter
    setEditingPropertyId(String(property.id));
  };

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-filter-bulk-editor"
    >
      <CommandList>
        {/* Filter list */}
        <CommandGroup>
          {simpleFilters.map(({ node: rule }) => {
            const property = properties.find(
              (p) => String(p.id) === rule.property
            );
            if (!property) {
              return null;
            }

            const isOpen = editingPropertyId === rule.property;

            return (
              <Popover
                key={rule.property}
                onOpenChange={(open) =>
                  setEditingPropertyId(open ? rule.property : null)
                }
                open={isOpen}
              >
                <PopoverTrigger
                  nativeButton={false}
                  render={
                    <CommandItem
                      className="cn-dataview-popup-inner"
                      onSelect={() =>
                        setEditingPropertyId(isOpen ? null : rule.property)
                      }
                      value={String(property.name ?? property.id)}
                    />
                  }
                >
                  <PropertyIcon type={property.type} />
                  <span className="flex-1 truncate">
                    {property.name ?? String(property.id)}
                  </span>
                  <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                    <IconPlaceholder
                      className="size-4 text-muted-foreground"
                      hugeicons="ArrowDown01Icon"
                      lucide="ChevronDownIcon"
                      phosphor="CaretDownIcon"
                      remixicon="RiArrowDownSLine"
                      tabler="IconChevronDown"
                    />
                  </CommandShortcut>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className={cn(
                    "cn-dataview-popup cn-dataview-popup-inset cn-dataview-popup-xl",
                    contentClassName
                  )}
                >
                  <SimpleFilterEditor
                    onClose={() => setEditingPropertyId(null)}
                    onRuleChange={(updatedRule) =>
                      handleRuleChange(rule.property, updatedRule)
                    }
                    property={property}
                    rule={rule}
                  />
                </PopoverContent>
              </Popover>
            );
          })}
        </CommandGroup>

        <CommandSeparator />

        {/* Actions */}
        <CommandGroup>
          <Popover onOpenChange={setPickerOpen} open={pickerOpen}>
            <PopoverTrigger
              nativeButton={false}
              render={
                <CommandItem
                  className="cn-dataview-popup-inner"
                  onSelect={() => setPickerOpen((prev) => !prev)}
                  value="add-filter"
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
              <span>{labels.addFilter}</span>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className={cn(
                "cn-dataview-popup cn-dataview-popup-lg",
                contentClassName
              )}
            >
              <SimpleFilterPicker
                onAddFilter={handleFilterAdded}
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
            <span>{labels.deleteFilter}</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { FilterBulkEditor, type FilterBulkEditorProps };
