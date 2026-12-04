"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import {
  useToolbarChipsRow,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import { Separator } from "@sparkyidea/ui/components/separator";
import { cn } from "@/lib/utils";
import { ChipsBar } from "@/registry/base-nova/components/dataview/toolbars/notion/chips-bar";

interface NotionToolbarChipsProps {
  /** Additional class names for the row container */
  className?: string;
  /** Property schema for filtering/sorting (optional if using context) */
  properties?: readonly PropertyMeta[];
}

/**
 * The Notion toolbar's full-width chips row:
 * [SortList] [Filter Chips...] [+ Filter] [Reset]
 *
 * Renders nothing unless filters or sorts are active *and* the row is
 * expanded. Visibility lives in ToolbarContext so it can be toggled from
 * a `<NotionToolbarActions />` rendered elsewhere (e.g. inside a
 * `PresetTabs` `trailing` slot). Adding a filter or sort auto-expands it.
 *
 * Place it as a direct `DataViewProvider` child, after the row(s) that
 * hold the actions.
 */
export function NotionToolbarChips({
  className,
  properties: propProperties,
}: NotionToolbarChipsProps) {
  const { properties: ctxProperties } = useToolbarContext();
  const properties = propProperties ?? ctxProperties;
  const { filter, filterAnalysis, isVisible, reset, setFilter } =
    useToolbarChipsRow();

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      data-slot="dataview-toolbar-chips"
    >
      <Separator orientation="horizontal" />
      <ChipsBar
        advancedFilter={filterAnalysis.advancedFilter}
        advancedFilterIndex={filterAnalysis.advancedFilterIndex}
        filter={filter}
        onFilterChange={setFilter}
        onReset={reset}
        properties={properties}
        ruleCount={filterAnalysis.ruleCount}
        simpleFilterConditions={filterAnalysis.simpleConditions}
      />
    </div>
  );
}

export type { NotionToolbarChipsProps };
