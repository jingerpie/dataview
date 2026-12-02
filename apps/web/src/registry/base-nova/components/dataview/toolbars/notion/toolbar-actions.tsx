"use client";

import { useDataViewLabels } from "@jingerpie/dataview-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { NotionFilterTool } from "@/registry/base-nova/components/dataview/toolbars/notion/filter-tool";
import { NotionSearchTool } from "@/registry/base-nova/components/dataview/toolbars/notion/search-tool";
import { NotionSortTool } from "@/registry/base-nova/components/dataview/toolbars/notion/sort-tool";
import { resolveSlot } from "@/registry/base-nova/lib/dataview/resolve-slot";

/**
 * Slots for the toolbar's action cluster. For each key:
 * - absent / `undefined` → the built-in part
 * - `null` → hidden
 * - a node → replaces the part
 *
 * `filter`, `sort` and `search` default to the built-in tools; `settings` is
 * hidden by default — opt in with `settings: <NotionSettingsTool />`.
 */
interface NotionToolbarActionSlots {
  filter?: ReactNode;
  search?: ReactNode;
  settings?: ReactNode;
  sort?: ReactNode;
}

interface NotionToolbarActionsProps {
  /** Accessible name for the toolbar landmark */
  "aria-label"?: string;
  /** Additional class names for the cluster container */
  className?: string;
  /** Replace, hide, or add the cluster's parts */
  slots?: NotionToolbarActionSlots;
}

/**
 * The Notion toolbar's icon cluster: [Filter] [Sort] [Search] [Settings].
 *
 * Pairs with `<NotionToolbarChips />`: the Filter/Sort buttons toggle the
 * chips row via ToolbarContext, so without a Chips sibling they have
 * nothing to expand. Alignment and row height are the host's job — use
 * it as `PresetTabs` `trailing` content, or reach for `<NotionToolbar />`
 * for a plain view without preset rows.
 *
 * @example
 * ```tsx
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
export function NotionToolbarActions({
  "aria-label": ariaLabel,
  className,
  slots = {},
}: NotionToolbarActionsProps) {
  const labels = useDataViewLabels();

  return (
    <div
      aria-label={ariaLabel ?? labels.toolbar}
      aria-orientation="horizontal"
      className={cn("flex items-center", className)}
      data-slot="dataview-toolbar-actions"
      role="toolbar"
    >
      {resolveSlot(slots.filter, <NotionFilterTool />)}
      {resolveSlot(slots.sort, <NotionSortTool />)}
      {resolveSlot(slots.search, <NotionSearchTool />)}
      {/* Settings has no built-in default: hidden unless a node is given */}
      {slots.settings}
    </div>
  );
}

export type { NotionToolbarActionSlots, NotionToolbarActionsProps };
