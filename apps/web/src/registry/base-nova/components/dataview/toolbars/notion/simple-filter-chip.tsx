"use client";

import type { PropertyMeta, WhereRule } from "@jingerpie/dataview-core";
import { getFilterPreview } from "@jingerpie/dataview-core";
import { useSimpleFilterChip } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { cn } from "@/lib/utils";
import { SimpleFilterEditor } from "@/registry/base-nova/components/dataview/filter/simple-filter-editor";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SimpleFilterChipProps {
  /** Classes for the chip (the popover trigger) */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Callback when rule changes */
  onRuleChange: (rule: WhereRule) => void;
  /** The property being filtered */
  property: PropertyMeta;
  /** The filter rule */
  rule: WhereRule;
  /**
   * Chip variant:
   * - `compact` - Shows property name only: [Icon] Property ▾
   * - `detailed` - Shows property + preview: [Icon] Property: Preview ▾
   * @default "compact"
   */
  variant?: "compact" | "detailed";
}

/**
 * Simple filter chip for the chips bar.
 *
 * Renders a chip trigger with property icon/name/preview,
 * opening a popover with SimpleFilterEditor.
 */
function SimpleFilterChip({
  className,
  contentClassName,
  rule,
  property,
  onRuleChange,
  variant = "compact",
}: SimpleFilterChipProps) {
  const { openPropertyId, setOpen } = useSimpleFilterChip();
  const isOpen = openPropertyId === rule.property;

  const handleOpenChange = (open: boolean) => {
    setOpen(open ? rule.property : null);
  };

  const close = () => setOpen(null);

  const displayName = property.name ?? String(property.id);

  const preview =
    variant === "detailed"
      ? getFilterPreview({
          condition: rule.condition,
          config: property.config,
          propertyType: property.type,
          value: rule.value,
        })
      : "";

  return (
    <Popover onOpenChange={handleOpenChange} open={isOpen}>
      <PopoverTrigger
        className={cn(
          "border-dashed",
          variant === "detailed" && "max-w-58",
          className
        )}
        data-slot="dataview-filter-chip"
        render={<Button size="sm" variant="outline" />}
      >
        <PropertyIcon type={property.type} />
        <span className="truncate">
          {displayName}
          {variant === "detailed" && preview}
        </span>
        <IconPlaceholder
          className="pointer-events-none size-4 text-muted-foreground"
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          tabler="IconChevronDown"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-inset cn-dataview-popup-xl",
          contentClassName
        )}
      >
        <SimpleFilterEditor
          onClose={close}
          onRuleChange={onRuleChange}
          property={property}
          rule={rule}
        />
      </PopoverContent>
    </Popover>
  );
}

export { SimpleFilterChip, type SimpleFilterChipProps };
