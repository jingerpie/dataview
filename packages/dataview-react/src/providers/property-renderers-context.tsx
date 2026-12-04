"use client";

import type { DataViewProperty, PropertyType } from "@jingerpie/dataview-core";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  useContext,
} from "react";

// ============================================================================
// Types
// ============================================================================

/** Props every renderer in a `PropertyRenderers` map receives. */
export interface PropertyRendererProps {
  /** The data item the value belongs to */
  item: unknown;
  /** The property being rendered */
  property: DataViewProperty<unknown>;
  /** Raw value (`item[key]`); `undefined` for formula and button properties */
  value: unknown;
}

/**
 * Renderers keyed by property type. A renderer replaces the built-in one for
 * every property of that type that has no `render` of its own.
 */
export type PropertyRenderers = Partial<
  Record<PropertyType, ComponentType<PropertyRendererProps>>
>;

// ============================================================================
// Context
// ============================================================================

const EMPTY_RENDERERS: PropertyRenderers = {};

const PropertyRenderersContext =
  createContext<PropertyRenderers>(EMPTY_RENDERERS);

interface PropertyRenderersProviderProps {
  children: ReactNode;
  renderers?: PropertyRenderers;
}

/**
 * Provides type-level property renderers. `DataViewProvider` renders one for
 * you; use this directly only for DataView parts outside a provider.
 */
export function PropertyRenderersProvider({
  children,
  renderers,
}: PropertyRenderersProviderProps) {
  return (
    <PropertyRenderersContext.Provider value={renderers ?? EMPTY_RENDERERS}>
      {children}
    </PropertyRenderersContext.Provider>
  );
}

/**
 * Read the type-level property renderers. Works outside a provider, where it
 * returns an empty map.
 */
export function usePropertyRenderers(): PropertyRenderers {
  return useContext(PropertyRenderersContext);
}
