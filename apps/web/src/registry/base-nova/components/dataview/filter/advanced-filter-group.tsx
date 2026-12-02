"use client";

import {
  type FilterGroupLevel,
  isWhereRule,
  type PropertyMeta,
  type WhereExpression,
  type WhereNode,
} from "@jingerpie/dataview-core";
import {
  type FilterGroupEditorState,
  useFilterGroupEditor,
} from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import { AddFilterButton } from "@/registry/base-nova/components/dataview/filter/advanced-add-filter-button";
import { AdvancedFilterActions } from "@/registry/base-nova/components/dataview/filter/advanced-filter-actions";
import { LogicPicker } from "@/registry/base-nova/components/dataview/filter/advanced-filter-logic-picker";
import { FilterRule } from "@/registry/base-nova/components/dataview/filter/advanced-filter-rule";

interface FilterGroupProps {
  /** Additional class names */
  className?: string;
  /** The connector logic from parent (how this group connects to siblings) */
  connectorLogic?: "and" | "or";
  /** The compound filter (AND/OR group) */
  filter: WhereExpression;
  /** Whether this is the first item in parent (for connector display) */
  isFirst: boolean;
  /** Whether this is the second item in parent (for dropdown display) */
  isSecond?: boolean;
  /** Current nesting level (0 = root, 1, 2) */
  level: FilterGroupLevel;
  /** Callback when filter changes */
  onChange: (filter: WhereExpression) => void;
  /** Callback when this group's connector logic changes (for parent) */
  onConnectorLogicChange?: (logic: "and" | "or") => void;
  /** Callback to duplicate this group (for nested groups) */
  onDuplicate?: () => void;
  /** Callback to remove this group (not available at root) */
  onRemove?: () => void;
  /** Callback to unwrap this group - replace with its single item (for nested groups) */
  onUnwrap?: (item: WhereNode) => void;
  /** Callback to wrap this group in another group (for nested groups) */
  onWrapInGroup?: () => void;
  /** Available properties to filter on */
  properties: readonly PropertyMeta[];
}

/**
 * Recursive filter group component.
 * Renders filter conditions and nested groups with AND/OR logic.
 */
export function FilterGroup({
  filter,
  properties,
  level,
  isFirst,
  isSecond = false,
  onChange,
  onRemove,
  onDuplicate,
  onUnwrap,
  onWrapInGroup,
  onConnectorLogicChange,
  connectorLogic = "and",
  className,
}: FilterGroupProps) {
  const editor = useFilterGroupEditor({
    filter,
    level,
    onChange,
    onUnwrap,
    properties,
  });

  // Container styles based on level
  const containerStyles = cn(
    "flex flex-1 flex-col gap-1",
    level === 1 &&
      "cn-dataview-filter-group border border-border/90 bg-muted/30 p-2",
    level === 2 &&
      "cn-dataview-filter-group-nested border border-border/80 bg-muted/20 p-2"
  );

  const addFilterButton = (
    <AddFilterButton
      canAddGroup={editor.canAddGroup}
      className="justify-start"
      onAddGroup={editor.addSubgroup}
      onAddRule={editor.addRule}
      properties={properties}
    />
  );

  // Root level group (no wrapper needed)
  if (level === 0) {
    return (
      <div
        className={cn(containerStyles, className)}
        data-slot="dataview-filter-group"
      >
        {/* Render items - only when there are items */}
        {editor.items.length > 0 && (
          <FilterGroupItems
            className="pt-1 pl-1"
            editor={editor}
            properties={properties}
          />
        )}
        {addFilterButton}
      </div>
    );
  }

  // Nested group: connector + container + actions button
  return (
    <div
      className={cn("flex items-start gap-1.5", className)}
      data-slot="dataview-filter-group"
    >
      <LogicPicker
        isFirst={isFirst}
        isSecond={isSecond}
        logic={connectorLogic}
        onLogicChange={onConnectorLogicChange ?? (() => undefined)}
      />

      <div className={containerStyles} data-slot="dataview-filter-group-body">
        <FilterGroupItems editor={editor} properties={properties} />
        {addFilterButton}
      </div>

      {/* Group actions menu (next to the group) */}
      {onRemove && (
        <AdvancedFilterActions
          onDuplicate={onDuplicate ?? (() => undefined)}
          onRemove={onRemove}
          onUnwrap={editor.canUnwrap ? editor.unwrap : undefined}
          onWrapInGroup={
            editor.canWrapGroup
              ? (onWrapInGroup ?? (() => undefined))
              : undefined
          }
        />
      )}
    </div>
  );
}

interface FilterGroupItemsProps {
  className?: string;
  editor: FilterGroupEditorState;
  properties: readonly PropertyMeta[];
}

/** The rules and nested groups of a group. */
function FilterGroupItems({
  className,
  editor,
  properties,
}: FilterGroupItemsProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {editor.items.map((item, index) => {
        if (isWhereRule(item)) {
          return (
            <FilterRule
              canWrapInGroup={editor.canWrapItems}
              isFirst={index === 0}
              isSecond={index === 1}
              key={index}
              logic={editor.logic}
              onDuplicate={() => editor.duplicateItem(index)}
              onLogicChange={editor.changeLogic}
              onRemove={() => editor.removeItem(index)}
              onRuleChange={(rule) => editor.updateRule(index, rule)}
              onWrapInGroup={() => editor.wrapItem(index)}
              properties={properties}
              rule={item}
            />
          );
        }

        // A nested group's connector is this group's logic
        return (
          <FilterGroup
            connectorLogic={editor.logic}
            filter={item}
            isFirst={index === 0}
            isSecond={index === 1}
            key={index}
            level={editor.nextLevel}
            onChange={(group) => editor.replaceItem(index, group)}
            onConnectorLogicChange={editor.changeLogic}
            onDuplicate={() => editor.duplicateItem(index)}
            onRemove={() => editor.removeItem(index)}
            onUnwrap={(unwrapped: WhereNode) =>
              editor.replaceItem(index, unwrapped)
            }
            onWrapInGroup={() => editor.wrapItem(index)}
            properties={properties}
          />
        );
      })}
    </div>
  );
}

export type { FilterGroupProps };
