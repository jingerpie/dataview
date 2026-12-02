"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useFilterBulkEditor,
} from "@jingerpie/dataview-react";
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
  const labels = useDataViewLabels();
  const {
    deleteAll,
    editingPropertyId,
    onFilterAdded,
    pickerOpen,
    rules,
    setEditingPropertyId,
    setPickerOpen,
    toggleEditing,
    updateRule,
  } = useFilterBulkEditor(onDeleteAll);

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-filter-bulk-editor"
    >
      <CommandList>
        {/* Filter list */}
        <CommandGroup>
          {rules.map((rule) => {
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
                      onSelect={() => toggleEditing(rule.property)}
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
                      updateRule(rule.property, updatedRule)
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
                  onSelect={() => setPickerOpen(!pickerOpen)}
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
                onAddFilter={onFilterAdded}
                properties={properties}
              />
            </PopoverContent>
          </Popover>
          <CommandItem
            className="cn-dataview-popup-inner text-destructive"
            onSelect={deleteAll}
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
