"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

// ============================================================================
// Types
// ============================================================================

/**
 * Every user-facing string the DataView UI renders, visible or accessible.
 *
 * Plain strings for fixed text; functions for text that depends on a value.
 * Pass a partial object to `DataViewProvider` `labels` (or `LabelsProvider`)
 * to translate or reword any of them.
 */
export interface DataViewLabels {
  actions: string;
  addAdvancedFilter: string;
  addFilter: string;
  addFilterGroup: string;
  addFilterGroupDescription: string;
  addFilterRule: string;
  addSort: string;
  addToAdvancedFilter: string;
  ascending: string;
  back: string;
  chartTotal: string;
  chartValue: string;
  checked: string;
  clearAll: string;
  clearDate: string;
  clearSearch: string;
  clearSelection: string;
  color: string;
  colorSettingsComingSoon: string;
  column: string;
  columnBy: string;
  /** Label of a filter condition; receives the built-in English label. */
  condition: (args: {
    label: string;
    operator: string;
    propertyType: string;
  }) => string;
  customDate: string;
  deleteFilter: string;
  deleteSort: string;
  descending: string;
  dragToReorder: string;
  duplicate: string;
  emptyDescription: string;

  // Views
  emptyTitle: string;
  enterValue: string;
  failedToLoad: string;
  failedToLoadMore: string;
  filter: string;

  // Filter
  filterBy: string;
  group: string;
  groupBy: string;
  hideEmptyGroups: string;
  invalidBoardConfig: string;
  invalidChartConfig: string;
  invalidGalleryConfig: string;
  invalidListConfig: string;
  invalidTableConfig: string;
  last7Days: string;
  last30Days: string;
  loading: string;
  loadingMoreGroups: string;
  loadMore: string;
  logicAnd: string;
  logicAndDescription: string;
  logicOr: string;
  logicOrDescription: string;
  media: string;
  missingXAxisLabel: string;
  missingYAxisLabel: string;
  next7Days: string;
  next30Days: string;
  nextPage: string;
  noFields: string;
  noGroupableProperties: string;
  noItems: string;
  none: string;
  noOptions: string;

  // Shared pickers
  noProperties: string;
  oneMonthAgo: string;
  oneMonthFromNow: string;
  oneWeekAgo: string;
  oneWeekFromNow: string;
  openFile: string;
  openFilter: string;
  openSearch: string;
  openSettings: string;
  openSort: string;

  // Pagination
  pagination: string;
  previewImage: string;
  previousPage: string;
  progress: (percent: number) => string;
  propertyVisibility: string;
  quantifierAny: string;
  quantifierEvery: string;
  quantifierNone: string;
  rangeEnd: string;
  rangeStart: string;
  relativeNext: string;
  relativePast: string;
  relativeThis: string;
  remove: string;
  removeSort: string;
  reset: string;
  rowsPerPage: string;
  ruleCount: (count: number) => string;
  scrollDown: string;
  scrollUp: string;
  search: string;
  searchFields: string;
  searchForProperty: string;
  searchPlaceholder: string;
  searchProperties: string;
  selectAll: string;

  // Date filter
  selectDate: string;
  selectedCount: (count: number) => string;
  selectOption: string;
  selectOptions: string;
  selectOrTypeDate: string;
  selectProperty: string;
  selectRange: string;
  selectRow: string;
  selectView: string;
  settings: string;
  showAs: string;
  showAsAlphabetical: string;
  showAsDay: string;
  showAsExact: string;
  showAsGroup: string;
  showAsMonth: string;
  showAsOption: string;
  showAsRelative: string;
  showAsWeek: string;
  showAsYear: string;
  sort: string;

  // Sort
  sortBy: string;
  sortCount: (count: number) => string;
  today: string;
  toggleChips: string;
  tomorrow: string;
  // Toolbar
  toolbar: string;
  unchecked: string;
  unitDay: string;
  unitMonth: string;
  unitWeek: string;
  unitYear: string;
  unwrapGroup: string;
  view: string;

  // Group and settings
  viewSettings: string;
  where: string;
  wrapInGroup: string;
  wrapInGroupDescription: string;
  yesterday: string;
}

// ============================================================================
// Defaults
// ============================================================================

export const DEFAULT_LABELS: DataViewLabels = {
  toolbar: "View controls",
  filter: "Filter",
  sort: "Sort",
  search: "Search",
  settings: "Settings",
  openFilter: "Filter",
  openSort: "Sort",
  openSearch: "Search",
  openSettings: "View settings",
  toggleChips: "Show filters and sorts",
  searchPlaceholder: "Type to search...",
  clearSearch: "Clear search",
  reset: "Reset",
  back: "Back",

  noProperties: "No properties found.",
  noOptions: "No options found.",
  noFields: "No fields found.",
  searchProperties: "Search properties...",
  searchFields: "Search fields...",
  actions: "Actions",
  none: "None",
  clearAll: "Clear all",
  remove: "Remove",
  clearSelection: "Clear selection",
  selectedCount: (count) => `${count} selected`,
  dragToReorder: "Drag to reorder",

  filterBy: "Filter by...",
  addFilter: "Add filter",
  addAdvancedFilter: "Add advanced filter",
  addFilterRule: "Add filter rule",
  addFilterGroup: "Add filter group",
  addFilterGroupDescription: "A group to nest more filters",
  deleteFilter: "Delete filter",
  duplicate: "Duplicate",
  wrapInGroup: "Wrap in group",
  unwrapGroup: "Unwrap group",
  wrapInGroupDescription: "Create a filter group around this",
  addToAdvancedFilter: "Add to advanced filter",
  selectProperty: "Select property...",
  enterValue: "Enter value...",
  selectOptions: "Select one or more options...",
  selectOption: "Select an option",
  checked: "Checked",
  unchecked: "Unchecked",
  logicAnd: "And",
  logicOr: "Or",
  logicAndDescription: "All filters must match",
  logicOrDescription: "At least one filter must match",
  where: "Where",
  quantifierAny: "Any",
  quantifierNone: "None",
  quantifierEvery: "Every",
  ruleCount: (count) => (count === 1 ? "1 rule" : `${count} rules`),
  condition: ({ label }) => label,

  selectDate: "Select a date",
  selectOrTypeDate: "Select or type a date...",
  clearDate: "Clear date",
  selectRange: "Select a range",
  rangeStart: "Starting",
  rangeEnd: "Ending",
  today: "Today",
  tomorrow: "Tomorrow",
  yesterday: "Yesterday",
  oneWeekAgo: "One week ago",
  oneWeekFromNow: "One week from now",
  oneMonthAgo: "One month ago",
  oneMonthFromNow: "One month from now",
  customDate: "Custom date",
  last7Days: "Last 7 days",
  next7Days: "Next 7 days",
  last30Days: "Last 30 days",
  next30Days: "Next 30 days",
  relativePast: "Past",
  relativeThis: "This",
  relativeNext: "Next",
  unitDay: "day",
  unitWeek: "week",
  unitMonth: "month",
  unitYear: "year",

  sortBy: "Sort by...",
  addSort: "Add sort",
  deleteSort: "Delete sort",
  removeSort: "Remove sort",
  ascending: "Ascending",
  descending: "Descending",
  sortCount: (count) => (count === 1 ? "1 sort" : `${count} sorts`),

  viewSettings: "View settings",
  propertyVisibility: "Property visibility",
  group: "Group",
  groupBy: "Group by",
  column: "Column",
  columnBy: "Column by",
  color: "Color",
  showAs: "Show as",
  hideEmptyGroups: "Hide empty groups",
  noGroupableProperties: "No groupable properties found.",
  searchForProperty: "Search for a property...",
  showAsOption: "Option",
  showAsGroup: "Group",
  showAsDay: "Day",
  showAsWeek: "Week",
  showAsMonth: "Month",
  showAsYear: "Year",
  showAsRelative: "Relative",
  showAsExact: "Exact",
  showAsAlphabetical: "Alphabetical",
  colorSettingsComingSoon: "Color settings coming soon...",

  pagination: "Pagination",
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  rowsPerPage: "Rows per page",
  noItems: "No items",
  loading: "Loading...",
  loadMore: "Load more",
  loadingMoreGroups: "Loading more groups...",
  failedToLoad: "Failed to load",
  failedToLoadMore: "Failed to load more",

  emptyTitle: "No Data Found",
  emptyDescription: "There is no data to show you right now",
  selectAll: "Select all",
  selectRow: "Select row",
  previewImage: "Preview image",
  selectView: "Select a view",
  scrollUp: "Scroll up",
  scrollDown: "Scroll down",
  view: "View",
  media: "Media",
  openFile: "Open file",
  progress: (percent) => `Progress: ${percent}%`,
  chartValue: "Value",
  chartTotal: "Total",
  missingXAxisLabel: "Missing X Axis Label",
  missingYAxisLabel: "Missing Y Axis Label",
  invalidTableConfig: "Invalid table configuration",
  invalidListConfig: "Invalid list configuration",
  invalidGalleryConfig: "Invalid gallery configuration",
  invalidBoardConfig: "Invalid board configuration",
  invalidChartConfig: "Invalid chart configuration",
};

// ============================================================================
// Context
// ============================================================================

const LabelsContext = createContext<DataViewLabels>(DEFAULT_LABELS);

/**
 * Merge label overrides over the defaults. An override that is `undefined`
 * keeps the default.
 */
export function mergeLabels(
  overrides: Partial<DataViewLabels> | undefined
): DataViewLabels {
  if (!overrides) {
    return DEFAULT_LABELS;
  }
  const defined = Object.fromEntries(
    Object.entries(overrides).filter(([, value]) => value !== undefined)
  );
  return { ...DEFAULT_LABELS, ...defined };
}

interface LabelsProviderProps {
  children: ReactNode;
  labels?: Partial<DataViewLabels>;
}

/**
 * Provides DataView labels. `DataViewProvider` renders one for you; use this
 * directly only for DataView parts outside a provider.
 */
export function LabelsProvider({ children, labels }: LabelsProviderProps) {
  const value = useMemo(() => mergeLabels(labels), [labels]);
  return (
    <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
  );
}

/**
 * Read the DataView labels. Works outside a provider, where it returns the
 * English defaults.
 */
export function useDataViewLabels(): DataViewLabels {
  return useContext(LabelsContext);
}
