import type {
  BadgeColor,
  PropertyConfig,
  SelectOption,
  StatusGroup,
} from "../types/property.type";

/**
 * Value helpers for multi-value filters (select, multiSelect, status).
 */

/** A status option with its group's color and icon. */
export interface StatusOption {
  color: BadgeColor;
  group: string;
  icon?: StatusGroup["icon"];
  value: string;
}

/** Tri-state for a status group header checkbox. */
export type GroupCheckState = boolean | "indeterminate";

/** Options of a select/multiSelect config; empty for any other config. */
export function getSelectOptions(
  config: PropertyConfig | undefined
): SelectOption[] {
  return (config && "options" in config ? config.options : undefined) ?? [];
}

/** Groups of a status config; empty for any other config. */
export function getStatusGroups(
  config: PropertyConfig | undefined
): StatusGroup[] {
  return config && "groups" in config ? config.groups : [];
}

/** Flatten status groups into options carrying the group color and icon. */
export function flattenStatusOptions(
  groups: readonly StatusGroup[]
): StatusOption[] {
  return groups.flatMap((group) =>
    group.options.map((value) => ({
      value,
      color: group.color,
      group: group.name,
      icon: group.icon,
    }))
  );
}

/** Add `value` if absent, remove it if present. */
export function toggleValue(
  values: readonly string[],
  value: string
): string[] {
  return values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
}

/** Add (checked) or remove (unchecked) all `groupValues`, without duplicates. */
export function toggleValues(
  values: readonly string[],
  groupValues: readonly string[],
  checked: boolean
): string[] {
  if (checked) {
    return [...new Set([...values, ...groupValues])];
  }
  return values.filter((v) => !groupValues.includes(v));
}

/** Checkbox state of a group given the selected values. */
export function getGroupCheckState(
  groupValues: readonly string[],
  selectedValues: readonly string[]
): GroupCheckState {
  const selectedCount = groupValues.filter((v) =>
    selectedValues.includes(v)
  ).length;
  if (selectedCount === 0) {
    return false;
  }
  if (selectedCount === groupValues.length) {
    return true;
  }
  return "indeterminate";
}

/** Options for the selected values, in selection order; unknown values are skipped. */
export function resolveSelectedOptions<T extends { value: string }>(
  selectedValues: readonly string[],
  options: readonly T[]
): T[] {
  return selectedValues
    .map((v) => options.find((o) => o.value === v))
    .filter((o): o is T => o !== undefined);
}

/** Options whose label (name, else value) contains `search`, case-insensitively. */
export function filterOptionsBySearch(
  options: readonly SelectOption[],
  search: string
): SelectOption[] {
  const query = search.toLowerCase();
  return options.filter((o) =>
    (o.name ?? o.value).toLowerCase().includes(query)
  );
}
