import type { PropertyMeta } from "../types/property.type";

/**
 * Property pickers (filter, sort, group) offer only the properties that
 * support the operation, sorted by display name.
 */

function isComputedProperty(property: PropertyMeta): boolean {
  return property.type === "formula" || property.type === "button";
}

/** Whether a property can be filtered on (not formula/button, not opted out). */
export function isFilterableProperty(property: PropertyMeta): boolean {
  return !isComputedProperty(property) && property.enableFilter !== false;
}

/** Whether a property can be sorted by (not formula/button, not opted out). */
export function isSortableProperty(property: PropertyMeta): boolean {
  return !isComputedProperty(property) && property.enableSort !== false;
}

/** Whether a property can be grouped by (not formula/button/filesMedia, not opted out). */
export function isGroupableProperty(property: PropertyMeta): boolean {
  return (
    !isComputedProperty(property) &&
    property.type !== "filesMedia" &&
    property.enableGroup !== false
  );
}

/** Property display name: its name, or its id when unnamed. */
export function getPropertyDisplayName(property: PropertyMeta): string {
  return property.name ?? String(property.id);
}

/** Copy of `properties` sorted alphabetically by display name. */
export function sortPropertiesByName<T extends PropertyMeta>(
  properties: readonly T[]
): T[] {
  return [...properties].sort((a, b) =>
    getPropertyDisplayName(a).localeCompare(getPropertyDisplayName(b))
  );
}

function pickProperties(
  properties: readonly PropertyMeta[],
  predicate: (property: PropertyMeta) => boolean,
  excludeIds: readonly string[]
): PropertyMeta[] {
  return sortPropertiesByName(
    properties.filter((p) => predicate(p) && !excludeIds.includes(String(p.id)))
  );
}

/** Filterable properties, minus `excludeIds`, sorted by name. */
export function getFilterableProperties(
  properties: readonly PropertyMeta[],
  excludeIds: readonly string[] = []
): PropertyMeta[] {
  return pickProperties(properties, isFilterableProperty, excludeIds);
}

/** Sortable properties, minus `excludeIds`, sorted by name. */
export function getSortableProperties(
  properties: readonly PropertyMeta[],
  excludeIds: readonly string[] = []
): PropertyMeta[] {
  return pickProperties(properties, isSortableProperty, excludeIds);
}

/** Groupable properties, sorted by name. */
export function getGroupableProperties(
  properties: readonly PropertyMeta[]
): PropertyMeta[] {
  return pickProperties(properties, isGroupableProperty, []);
}

/** First filterable property in schema order (the default for new rules). */
export function getFirstFilterableProperty(
  properties: readonly PropertyMeta[]
): PropertyMeta | undefined {
  return properties.find(isFilterableProperty);
}
