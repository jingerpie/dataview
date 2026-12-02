import type { PropertyMeta } from "../types/property.type";

/**
 * Conversion between stored filter values and text input values for
 * text-like and number filters. Number properties honour `config.scale`
 * (e.g. cents stored as integers shown as dollars with scale 100).
 */

/** Result of parsing filter input; `null` means "ignore this input". */
export type ParsedFilterInput = { value: unknown } | null;

/** Scale factor of a number property; 1 for anything else. */
export function getNumberScale(property: PropertyMeta): number {
  if (property.type !== "number") {
    return 1;
  }
  const config = property.config;
  return (config && "scale" in config ? config.scale : undefined) ?? 1;
}

/** Stored value → input text (e.g. 1299 → "12.99" with scale 100). */
export function toScaledDisplayValue(value: unknown, scale: number): string {
  if (value == null) {
    return "";
  }
  if (scale !== 1) {
    return String(Number(value) / scale);
  }
  return String(value);
}

/**
 * Input text → stored number (e.g. "12.99" → 1299 with scale 100).
 * Empty input clears the value; non-numeric input is ignored.
 */
export function parseScaledInput(
  input: string,
  scale: number
): ParsedFilterInput {
  if (input === "") {
    return { value: undefined };
  }
  const num = Number(input);
  if (Number.isNaN(num)) {
    return null;
  }
  return { value: scale === 1 ? num : Math.round(num * scale) };
}

/** Input text for a text or number filter value. */
export function toTextFilterDisplayValue(
  property: PropertyMeta,
  value: unknown
): string {
  if (property.type === "number") {
    return toScaledDisplayValue(value, getNumberScale(property));
  }
  return String(value ?? "");
}

/** Filter value for text or number input; empty text clears the value. */
export function parseTextFilterInput(
  property: PropertyMeta,
  input: string
): ParsedFilterInput {
  if (property.type === "number") {
    return parseScaledInput(input, getNumberScale(property));
  }
  return { value: input || undefined };
}
