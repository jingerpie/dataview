"use client";

import type { SettingsSection } from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  useDataViewLabels,
  useFilterParams,
  useGroupingPropertyNames,
  useSettingsNavigation,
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
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SettingsColor } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-color";
import { SettingsColumn } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-column";
import { SettingsFilter } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-filter";
import { SettingsGroup } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-group";
import { SettingsSort } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-sort";
import { SettingsVisibility } from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-visibility";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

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
): Record<Exclude<SettingsSection, null>, string> => ({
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

  const nav = useSettingsNavigation();

  const { filter } = useFilterParams();
  const { sort: sorts } = useSortParams();

  const visibleCount = propertyVisibility.length;
  const filterCount = filter?.length ?? 0;
  const sortCount = sorts.length;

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
            <SettingsMenuItem
              detail={visibleCount > 0 ? visibleCount : null}
              icon={
                <IconPlaceholder
                  hugeicons="ViewIcon"
                  lucide="EyeIcon"
                  phosphor="EyeIcon"
                  remixicon="RiEyeLine"
                  tabler="IconEye"
                />
              }
              label={labels.propertyVisibility}
              onSelect={() => nav.goTo("visibility")}
              value="visibility"
            />
          )}

          {enableFilter && (
            <SettingsMenuItem
              detail={filterCount > 0 ? filterCount : null}
              icon={
                <IconPlaceholder
                  hugeicons="FilterIcon"
                  lucide="FilterIcon"
                  phosphor="FunnelIcon"
                  remixicon="RiFilterLine"
                  tabler="IconFilter"
                />
              }
              label={labels.filter}
              onSelect={() => nav.goTo("filter")}
              value="filter"
            />
          )}

          {enableSort && (
            <SettingsMenuItem
              detail={sortCount > 0 ? sortCount : null}
              icon={
                <IconPlaceholder
                  hugeicons="ArrowUpDownIcon"
                  lucide="ArrowDownUpIcon"
                  phosphor="ArrowsDownUpIcon"
                  remixicon="RiArrowUpDownLine"
                  tabler="IconArrowsSort"
                />
              }
              label={labels.sort}
              onSelect={() => nav.goTo("sort")}
              value="sort"
            />
          )}

          {enableColumn && (
            <SettingsMenuItem
              detail={columnProperty || null}
              icon={
                <IconPlaceholder
                  hugeicons="LayoutTwoColumnIcon"
                  lucide="Columns2Icon"
                  phosphor="ColumnsIcon"
                  remixicon="RiLayoutColumnLine"
                  tabler="IconColumns"
                />
              }
              label={labels.column}
              onSelect={() => nav.goTo("column")}
              value="column"
            />
          )}

          {enableGroup && (
            <SettingsMenuItem
              detail={groupProperty || null}
              icon={
                <IconPlaceholder
                  hugeicons="Layers01Icon"
                  lucide="GroupIcon"
                  phosphor="StackIcon"
                  remixicon="RiStackLine"
                  tabler="IconStack2"
                />
              }
              label={labels.group}
              onSelect={() => nav.goTo("group")}
              value="group"
            />
          )}

          {enableConditionalColor && (
            <SettingsMenuItem
              detail={null}
              icon={
                <IconPlaceholder
                  hugeicons="PaintBoardIcon"
                  lucide="PaletteIcon"
                  phosphor="PaletteIcon"
                  remixicon="RiPaletteLine"
                  tabler="IconPalette"
                />
              }
              label={labels.color}
              onSelect={() => nav.goTo("color")}
              value="conditional-color"
            />
          )}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  const renderSectionContent = () => {
    switch (nav.section) {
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
            onSubSectionChange={nav.goToColumnSubSection}
            properties={properties}
            subSection={nav.columnSubSection}
          />
        );
      case "group":
      case "group-property":
      case "group-showAs":
        return (
          <SettingsGroup
            onSubSectionChange={nav.goToGroupSubSection}
            properties={properties}
            subSection={nav.groupSubSection}
          />
        );
      case "color":
        return <SettingsColor />;
      default:
        return null;
    }
  };

  return (
    <Popover onOpenChange={nav.setOpen} open={nav.open}>
      {renderTrigger()}
      <PopoverContent
        align="end"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-auto-xl",
          contentClassName
        )}
      >
        {/* Back button - only shown in sub-sections */}
        {nav.section && (
          <div
            className="flex items-center gap-2 px-2 pt-2"
            data-slot="dataview-settings-header"
          >
            <Button
              aria-label={labels.back}
              onClick={nav.back}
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
              {getSectionTitles(labels)[nav.section]}
            </span>
          </div>
        )}

        {/* Content */}
        {nav.section ? renderSectionContent() : renderMainMenu()}
      </PopoverContent>
    </Popover>
  );
}

interface SettingsMenuItemProps {
  /** Muted trailing text (count or property name); null hides it */
  detail: ReactNode;
  /** Leading icon */
  icon: ReactNode;
  label: string;
  onSelect: () => void;
  value: string;
}

/** Main menu row that opens a section: icon, label, detail, chevron. */
function SettingsMenuItem({
  detail,
  icon,
  label,
  onSelect,
  value,
}: SettingsMenuItemProps) {
  return (
    <CommandItem
      className="cn-dataview-popup-inner"
      onSelect={onSelect}
      value={value}
    >
      {icon}
      <span className="flex-1">{label}</span>
      <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
        {detail !== null && (
          <span className="text-muted-foreground">{detail}</span>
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
  );
}

export { NotionSettingsTool, type NotionSettingsToolProps };
