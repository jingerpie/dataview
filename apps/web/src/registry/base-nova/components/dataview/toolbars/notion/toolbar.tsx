// biome-ignore-all lint/performance/noBarrelFile: `./toolbars/notion` package export path — surfaces the pieces for app consumers
"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  type NotionToolbarActionSlots,
  NotionToolbarActions,
} from "@/registry/base-nova/components/dataview/toolbars/notion/toolbar-actions";
import { NotionToolbarChips } from "@/registry/base-nova/components/dataview/toolbars/notion/toolbar-chips";
import { resolveSlot } from "@/registry/base-nova/lib/dataview/resolve-slot";

export {
  NotionFilterTool,
  type NotionFilterToolProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/filter-tool";
export {
  NotionSearchTool,
  type NotionSearchToolProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/search-tool";
export {
  NotionSettingsTool,
  type NotionSettingsToolProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/settings-tool/settings-tool";
export {
  NotionSortTool,
  type NotionSortToolProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/sort-tool";
export {
  type NotionToolbarActionSlots,
  NotionToolbarActions,
  type NotionToolbarActionsProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/toolbar-actions";
export {
  NotionToolbarChips,
  type NotionToolbarChipsProps,
} from "@/registry/base-nova/components/dataview/toolbars/notion/toolbar-chips";

/**
 * Slots for `NotionToolbar`: the four action slots plus the chips row.
 * Absent / `undefined` → built-in part, `null` → hidden, a node → replaces it.
 */
interface NotionToolbarSlots extends NotionToolbarActionSlots {
  chips?: ReactNode;
}

interface NotionToolbarProps extends ComponentProps<"div"> {
  /** Leading content (tabs, etc.) — always visible on the left of row 1 */
  children?: ReactNode;
  /** Replace, hide, or add the toolbar's parts */
  slots?: NotionToolbarSlots;
}

/**
 * Notion-style toolbar with two-row layout — the composition of
 * `NotionToolbarActions` (row 1, right) and `NotionToolbarChips` (row 2).
 *
 * Reads properties, visibility and query state from DataViewProvider.
 *
 * Row 1: [children] -------- [Filter] [Sort] [Search] [Settings]
 * Row 2: [SortList] [Filter Chips...] [+ Filter] (conditional)
 *
 * Each part is a slot: omit the key for the built-in part, pass `null` to
 * hide it, or pass a node to replace it. Settings is hidden by default.
 *
 * @example
 * ```tsx
 * // Plain view — recommended when there are no preset rows
 * <DataViewProvider properties={productProperties} …>
 *   <NotionToolbar slots={{ settings: <NotionSettingsTool /> }} />
 *   <TableView />
 * </DataViewProvider>
 *
 * // Hide search, wrap the filter tool
 * <NotionToolbar
 *   slots={{ search: null, filter: <MyFilterWrapper><NotionFilterTool /></MyFilterWrapper> }}
 * />
 *
 * // Preset rows — use the pieces directly so the actions sit on the tab row
 * <DataViewProvider …>
 *   <PresetTabs
 *     options={presets}
 *     trailing={<NotionToolbarActions slots={{ settings: <NotionSettingsTool /> }} />}
 *   />
 *   <NotionToolbarChips />
 *   <GalleryView … />
 * </DataViewProvider>
 * ```
 */
export function NotionToolbar({
  children,
  className,
  slots = {},
  ...props
}: NotionToolbarProps) {
  const { chips, ...actionSlots } = slots;

  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      data-slot="dataview-toolbar"
      {...props}
    >
      {/* Row 1: children left, actions right */}
      <div
        className="flex h-9 items-center gap-2"
        data-slot="dataview-toolbar-row"
      >
        {children && <div className="flex flex-1 gap-2">{children}</div>}
        <NotionToolbarActions className="ml-auto" slots={actionSlots} />
      </div>

      {/* Row 2: chips bar (conditional) */}
      {resolveSlot(chips, <NotionToolbarChips />)}
    </div>
  );
}

export type { NotionToolbarProps, NotionToolbarSlots };
