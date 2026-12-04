"use client";

import {
  useDataViewLabels,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@sparkyidea/ui/components/command";
import { cn } from "@/lib/utils";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

interface SettingsVisibilityProps {
  /** Additional class names */
  className?: string;
  /** Property IDs to exclude from the list */
  excludedPropertyIds?: string[];
}

/**
 * Property visibility section for settings panel.
 *
 * Reads properties and visibility state from ToolbarContext.
 */
function SettingsVisibility({
  className,
  excludedPropertyIds = [],
}: SettingsVisibilityProps) {
  const { properties, propertyVisibility, toggleProperty } =
    useToolbarContext();
  const labels = useDataViewLabels();

  // Filter out hidden and excluded properties
  const availableProperties = properties.filter(
    (property) =>
      property.hidden !== true &&
      !excludedPropertyIds.includes(String(property.id))
  );

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-settings-visibility"
    >
      <CommandInput placeholder={labels.searchProperties} />
      <CommandEmpty>{labels.noProperties}</CommandEmpty>
      <CommandList>
        <CommandGroup>
          {availableProperties.map((property) => {
            const propertyId = String(property.id);
            const isVisible = propertyVisibility.includes(propertyId);
            return (
              <CommandItem
                className="cn-dataview-popup-inner"
                key={propertyId}
                onSelect={() => toggleProperty(propertyId)}
                value={String(property.name ?? property.id)}
              >
                <span className="flex-1 truncate">
                  {property.name ?? String(property.id)}
                </span>
                <CommandShortcut
                  className={`${COMMAND_ITEM_TRAILING_CLASS} text-current`}
                >
                  {isVisible ? (
                    <IconPlaceholder
                      hugeicons="ViewIcon"
                      lucide="EyeIcon"
                      phosphor="EyeIcon"
                      remixicon="RiEyeLine"
                      tabler="IconEye"
                    />
                  ) : (
                    <IconPlaceholder
                      hugeicons="ViewOffIcon"
                      lucide="EyeOffIcon"
                      phosphor="EyeSlashIcon"
                      remixicon="RiEyeOffLine"
                      tabler="IconEyeOff"
                    />
                  )}
                </CommandShortcut>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { SettingsVisibility, type SettingsVisibilityProps };
