"use client";

import { useSearchParams } from "@jingerpie/dataview-react";
import { SearchInput } from "@/registry/base-nova/components/dataview/search/search-input";

interface NotionSearchToolProps {
  /** Classes for the trigger button / expanded input */
  className?: string;
  /** Placeholder text @default labels.searchPlaceholder */
  placeholder?: string;
  /**
   * Trigger variant (collapsed state):
   * - `default` - Icon + text, outline button
   * - `icon` - Icon only, ghost button
   * @default "icon"
   */
  variant?: "default" | "icon";
}

/**
 * Search toolbar control — a `SearchInput` wired to the `search` query param.
 * Reads everything from context, so it works with no props; use it as
 * `NotionToolbar` `slots.search` content or wrap it.
 */
function NotionSearchTool({
  className,
  placeholder,
  variant = "icon",
}: NotionSearchToolProps) {
  const { search, setSearch } = useSearchParams();

  return (
    <SearchInput
      className={className}
      onChange={setSearch}
      placeholder={placeholder}
      value={search}
      variant={variant}
    />
  );
}

export { NotionSearchTool, type NotionSearchToolProps };
