import type {
  DateShowAs,
  GroupByConfig,
  StatusShowAs,
  TextShowAs,
} from "../types/group.type";
import type { PropertyMeta } from "../types/property.type";

/**
 * Pure helpers behind the group/column settings (group picker, show-as picker).
 */

const DATE_SHOW_AS: readonly DateShowAs[] = [
  "day",
  "week",
  "month",
  "year",
  "relative",
];
const STATUS_SHOW_AS: readonly StatusShowAs[] = ["option", "group"];
const TEXT_SHOW_AS: readonly TextShowAs[] = ["exact", "alphabetical"];
/** Number groups use the bucket step as their show-as value. */
const NUMBER_SHOW_AS = ["1", "10", "100", "1000"] as const;

/** Group types that offer "Show as" options. */
export type ShowAsGroupType = "status" | "date" | "text" | "number";

/** Show-as values per group type, in display order. */
export const GROUP_SHOW_AS_VALUES: Record<ShowAsGroupType, readonly string[]> =
  {
    status: STATUS_SHOW_AS,
    date: DATE_SHOW_AS,
    text: TEXT_SHOW_AS,
    number: NUMBER_SHOW_AS,
  };

/** Default number range when a number group has none yet. */
const DEFAULT_NUMBER_RANGE: [number, number] = [0, 1000];

function isShowAsGroupType(type: string): type is ShowAsGroupType {
  return type in GROUP_SHOW_AS_VALUES;
}

function isOneOf<T extends string>(
  values: readonly T[],
  value: string
): value is T {
  return values.some((v) => v === value);
}

/** Show-as values for a group type, or null when it has none. */
export function getGroupShowAsValues(
  type: string | null
): readonly string[] | null {
  if (!(type && isShowAsGroupType(type))) {
    return null;
  }
  return GROUP_SHOW_AS_VALUES[type];
}

/** Current show-as value of a config, or null when the type has none. */
export function getGroupShowAsValue(
  config: GroupByConfig | null
): string | null {
  if (!config) {
    return null;
  }
  switch (config.propertyType) {
    case "status":
    case "date":
      return config.showAs ?? null;
    case "text":
      return config.showAs ?? "exact";
    case "number":
      return String(config.numberRange?.step ?? 100);
    case "select":
    case "multiSelect":
    case "checkbox":
      return null;
    default: {
      const unknownConfig: never = config;
      throw new Error(`Unknown propertyType: ${JSON.stringify(unknownConfig)}`);
    }
  }
}

/**
 * Config with a new show-as value applied (other fields kept). Returns null
 * when the config type has no show-as or the value does not belong to it.
 */
export function applyGroupShowAs(
  config: GroupByConfig,
  value: string
): GroupByConfig | null {
  switch (config.propertyType) {
    case "status":
      return isOneOf(STATUS_SHOW_AS, value)
        ? { ...config, showAs: value }
        : null;
    case "date":
      return isOneOf(DATE_SHOW_AS, value) ? { ...config, showAs: value } : null;
    case "text":
      return isOneOf(TEXT_SHOW_AS, value) ? { ...config, showAs: value } : null;
    case "number":
      return {
        ...config,
        numberRange: {
          range: config.numberRange?.range ?? DEFAULT_NUMBER_RANGE,
          step: Number.parseInt(value, 10),
        },
      };
    case "select":
    case "multiSelect":
    case "checkbox":
      return null;
    default: {
      const unknownConfig: never = config;
      throw new Error(`Unknown propertyType: ${JSON.stringify(unknownConfig)}`);
    }
  }
}

/** Default group config for grouping by `property`, or null when it can't be grouped. */
export function createGroupConfig(
  property: PropertyMeta
): GroupByConfig | null {
  const propertyId = property.id;
  switch (property.type) {
    case "select":
    case "multiSelect":
    case "checkbox":
    case "number":
      return { propertyType: property.type, propertyId };
    case "status":
      return { propertyType: "status", propertyId, showAs: "option" };
    case "date":
      return { propertyType: "date", propertyId, showAs: "day" };
    case "text":
    case "url":
    case "email":
    case "phone":
      return { propertyType: "text", propertyId, showAs: "exact" };
    default:
      return null;
  }
}
