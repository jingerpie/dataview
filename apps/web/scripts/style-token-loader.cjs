"use strict";
/**
 * Turbopack loader for the demo app: replace the `cn-*` style tokens in the
 * registry sources with the classes of the default shadcn style, the same
 * way scripts/build-registry.ts does for the published registry. The demo
 * then merges caller classes over token classes exactly like an installed
 * copy does.
 *
 * Options: `styleMap`, token -> classes, from `createStyleMap` (next.config.ts).
 */
const { twMerge } = require("tailwind-merge");

const LITERAL = /"([^"\n]*\bcn-[^"\n]*)"/g;
const WHITESPACE = /\s+/;

module.exports = function styleTokenLoader(source) {
  const { styleMap } = this.getOptions();
  return source.replace(LITERAL, (_match, classes) => {
    const expanded = classes
      .split(WHITESPACE)
      .map((name) => styleMap[name] ?? name)
      .join(" ");
    return `"${twMerge(expanded)}"`;
  });
};
