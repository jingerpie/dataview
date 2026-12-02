"use client";

import {
  type DataViewLabels,
  useDataViewLabels,
  useFilterParams,
  useGroupingPropertyNames,
  useSortParams,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SettingsColor } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-color";
import { SettingsColumn } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-column";
import { SettingsFilter } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-filter";
import { SettingsGroup } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-group";
import { SettingsSort } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-sort";
import { SettingsVisibility } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-visibility";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

type ActiveSection =
  | "visibility"
  | "filter"
  | "sort"
  | "column"
  | "column-property"
  | "column-showAs"
  | "group"
  | "group-property"
  | "group-showAs"
  | "color"
  | null;

interface NotionSettingsToolProps {
  /** Classes for the trigger button */
  className?: string;
  /**
   * Column property name shown in the menu (board view only).
   * @default derived from the current column config
   */
  columnProperty?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /**
   * Enable column setting (board view only). Always on when a column
   * config exists.
   * @default false
   */
  enableColumn?: boolean;
  /** Enable conditional color setting */
  enableConditionalColor?: boolean;
  /** Enable filter setting */
  enableFilter?: boolean;
  /** Enable group setting */
  enableGroup?: boolean;
  /** Enable sort setting */
  enableSort?: boolean;
  /** Enable property visibility setting */
  enableVisibility?: boolean;
  /**
   * Group property name shown in the menu.
   * @default derived from the current group config
   */
  groupProperty?: string;
  /**
   * Trigger variant:
   * - `default` - Settings icon with "Settings" label
   * - `icon` - Settings icon only, ghost button
   * @default "icon"
   */
  variant?: "default" | "icon";
}

const getSectionTitles = (
  labels: DataViewLabels
): Record<Exclude<ActiveSection, null>, string> => ({
  visibility: labels.propertyVisibility,
  filter: labels.filter,
  sort: labels.sort,
  column: labels.column,
  "column-property": labels.columnBy,
  "column-showAs": labels.showAs,
  group: labels.group,
  "group-property": labels.groupBy,
  "group-showAs": labels.showAs,
  color: labels.color,
});

/**
 * Settings tool for the Notion toolbar. Hidden in the toolbar by default —
 * opt in with `slots={{ settings: <NotionSettingsTool /> }}`.
 *
 * Reads properties, visibility, and the group/column property names from
 * context; the column section turns on by itself when a column config exists.
 * Each section renders its own Command component.
 */
function NotionSettingsTool({
  className,
  columnProperty: propColumnProperty,
  contentClassName,
  enableColumn: propEnableColumn = false,
  enableConditionalColor = false,
  enableFilter = true,
  enableGroup = true,
  enableSort = true,
  enableVisibility = true,
  groupProperty: propGroupProperty,
  variant = "icon",
}: NotionSettingsToolProps) {
  const { properties, propertyVisibility } = useToolbarContext();
  const { columnPropertyName, groupPropertyName, hasColumn } =
    useGroupingPropertyNames();
  const columnProperty = propColumnProperty ?? columnPropertyName;
  const groupProperty = propGroupProperty ?? groupPropertyName;
  const enableColumn = propEnableColumn || hasColumn;
  const labels = useDataViewLabels();

  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<ActiveSection>(null);

  const { filter } = useFilterParams();
  const { sort: sorts } = useSortParams();

  const visibleCount = propertyVisibility.length;
  const filterCount = filter?.length ?? 0;
  const sortCount = sorts.length;

  // Reset to main menu when popover opens
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setActiveSection(null);
    }
    setOpen(isOpen);
  };

  const renderTrigger = () => {
    if (variant === "icon") {
      return (
        <PopoverTrigger
          className={className}
          data-slot="dataview-settings-tool"
          render={
            <Button
              aria-label={labels.openSettings}
              size="icon"
              variant="ghost"
            />
          }
        >
          <IconPlaceholder
            hugeicons="SlidersHorizontalIcon"
            lucide="Settings2Icon"
            phosphor="SlidersHorizontalIcon"
            remixicon="RiEqualizerLine"
            tabler="IconAdjustmentsHorizontal"
          />
        </PopoverTrigger>
      );
    }

    return (
      <PopoverTrigger
        className={className}
        data-slot="dataview-settings-tool"
        render={<Button variant="outline" />}
      >
        <IconPlaceholder
          hugeicons="SlidersHorizontalIcon"
          lucide="Settings2Icon"
          phosphor="SlidersHorizontalIcon"
          remixicon="RiEqualizerLine"
          tabler="IconAdjustmentsHorizontal"
        />
        <span>{labels.settings}</span>
      </PopoverTrigger>
    );
  };

  const renderMainMenu = () => (
    <Command className="p-0" data-slot="dataview-settings-menu">
      <CommandList>
        <CommandGroup heading={labels.viewSettings}>
          {enableVisibility && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("visibility")}
              value="visibility"
            >
              <IconPlaceholder
                hugeicons="ViewIcon"
                lucide="EyeIcon"
                phosphor="EyeIcon"
                remixicon="RiEyeLine"
                tabler="IconEye"
              />
              <span className="flex-1">{labels.propertyVisibility}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                {visibleCount > 0 && (
                  <span className="text-muted-foreground">{visibleCount}</span>
                )}
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {enableFilter && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("filter")}
              value="filter"
            >
              <IconPlaceholder
                hugeicons="FilterIcon"
                lucide="FilterIcon"
                phosphor="FunnelIcon"
                remixicon="RiFilterLine"
                tabler="IconFilter"
              />
              <span className="flex-1">{labels.filter}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                {filterCount > 0 && (
                  <span className="text-muted-foreground">{filterCount}</span>
                )}
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {enableSort && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("sort")}
              value="sort"
            >
              <IconPlaceholder
                hugeicons="ArrowUpDownIcon"
                lucide="ArrowDownUpIcon"
                phosphor="ArrowsDownUpIcon"
                remixicon="RiArrowUpDownLine"
                tabler="IconArrowsSort"
              />
              <span className="flex-1">{labels.sort}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                {sortCount > 0 && (
                  <span className="text-muted-foreground">{sortCount}</span>
                )}
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {enableColumn && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("column")}
              value="column"
            >
              <IconPlaceholder
                hugeicons="LayoutTwoColumnIcon"
                lucide="Columns2Icon"
                phosphor="ColumnsIcon"
                remixicon="RiLayoutColumnLine"
                tabler="IconColumns"
              />
              <span className="flex-1">{labels.column}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                {columnProperty && (
                  <span className="text-muted-foreground">
                    {columnProperty}
                  </span>
                )}
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {enableGroup && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("group")}
              value="group"
            >
              <IconPlaceholder
                hugeicons="Layers01Icon"
                lucide="GroupIcon"
                phosphor="StackIcon"
                remixicon="RiStackLine"
                tabler="IconStack2"
              />
              <span className="flex-1">{labels.group}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                {groupProperty && (
                  <span className="text-muted-foreground">{groupProperty}</span>
                )}
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {enableConditionalColor && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={() => setActiveSection("color")}
              value="conditional-color"
            >
              <IconPlaceholder
                hugeicons="PaintBoardIcon"
                lucide="PaletteIcon"
                phosphor="PaletteIcon"
                remixicon="RiPaletteLine"
                tabler="IconPalette"
              />
              <span className="flex-1">{labels.color}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  // Handle column sub-section changes
  const handleColumnSubSectionChange = (
    subSection: "property" | "showAs" | null
  ) => {
    if (subSection === "property") {
      setActiveSection("column-property");
    } else if (subSection === "showAs") {
      setActiveSection("column-showAs");
    } else {
      setActiveSection("column");
    }
  };

  // Handle group sub-section changes
  const handleGroupSubSectionChange = (
    subSection: "property" | "showAs" | null
  ) => {
    if (subSection === "property") {
      setActiveSection("group-property");
    } else if (subSection === "showAs") {
      setActiveSection("group-showAs");
    } else {
      setActiveSection("group");
    }
  };

  // Get the back navigation target
  const getBackTarget = (): ActiveSection => {
    if (
      activeSection === "column-property" ||
      activeSection === "column-showAs"
    ) {
      return "column";
    }
    if (
      activeSection === "group-property" ||
      activeSection === "group-showAs"
    ) {
      return "group";
    }
    return null;
  };

  // Get the current column sub-section for SettingsColumn
  const getColumnSubSection = (): "property" | "showAs" | null => {
    if (activeSection === "column-property") {
      return "property";
    }
    if (activeSection === "column-showAs") {
      return "showAs";
    }
    return null;
  };

  // Get the current group sub-section for SettingsGroup
  const getGroupSubSection = (): "property" | "showAs" | null => {
    if (activeSection === "group-property") {
      return "property";
    }
    if (activeSection === "group-showAs") {
      return "showAs";
    }
    return null;
  };

  const renderSectionContent = () => {
    switch (activeSection) {
      case "visibility":
        return <SettingsVisibility />;
      case "filter":
        return <SettingsFilter properties={properties} />;
      case "sort":
        return <SettingsSort properties={properties} />;
      case "column":
      case "column-property":
      case "column-showAs":
        return (
          <SettingsColumn
            onSubSectionChange={handleColumnSubSectionChange}
            properties={properties}
            subSection={getColumnSubSection()}
          />
        );
      case "group":
      case "group-property":
      case "group-showAs":
        return (
          <SettingsGroup
            onSubSectionChange={handleGroupSubSectionChange}
            properties={properties}
            subSection={getGroupSubSection()}
          />
        );
      case "color":
        return <SettingsColor />;
      default:
        return null;
    }
  };

  return (
    <Popover onOpenChange={handleOpenChange} open={open}>
      {renderTrigger()}
      <PopoverContent
        align="end"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-auto-xl",
          contentClassName
        )}
      >
        {/* Back button - only shown in sub-sections */}
        {activeSection && (
          <div
            className="flex items-center gap-2 px-2 pt-2"
            data-slot="dataview-settings-header"
          >
            <Button
              aria-label={labels.back}
              onClick={() => setActiveSection(getBackTarget())}
              size="icon-xs"
              variant="ghost"
            >
              <IconPlaceholder
                className="size-4"
                hugeicons="ArrowLeft02Icon"
                lucide="ArrowLeftIcon"
                phosphor="ArrowLeftIcon"
                remixicon="RiArrowLeftLine"
                tabler="IconArrowLeft"
              />
            </Button>
            <span className="font-medium text-sm">
              {getSectionTitles(labels)[activeSection]}
            </span>
          </div>
        )}

        {/* Content */}
        {activeSection ? renderSectionContent() : renderMainMenu()}
      </PopoverContent>
    </Popover>
  );
}

export { NotionSettingsTool, type NotionSettingsToolProps };
