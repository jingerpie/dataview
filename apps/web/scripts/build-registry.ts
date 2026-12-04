/**
 * Build the DataView shadcn registry from apps/web/registry.metadata.json.
 *
 * 1. Expand each item's file list and assign every registry file to exactly
 *    one item.
 * 2. Follow each file's imports:
 *    - `@/registry/base-nova/...` in another item -> registry dependency URL
 *    - `@sparkyidea/ui/components/x` -> stock shadcn item `x`, rewritten to
 *      `@/registry/base-nova/ui/x` so the CLI maps it to the user's ui alias
 *    - `@/lib/utils` -> stock `utils`
 *    - npm packages -> `dependencies` with pinned ranges; workspace package
 *      imports must match a public package export
 *    Relative imports, other aliases, and workspace-only packages fail.
 *    - `@/registry/base-nova/components/icon-placeholder` -> left verbatim,
 *      with no dependency (see 3)
 * 3. Icons: registry files write every icon as a self-closing
 *    `<IconPlaceholder lucide="…" tabler="…" hugeicons="…" phosphor="…"
 *    remixicon="…" />` with string literals. On `shadcn add`, the CLI's icon
 *    transform swaps it for the icon of the user's `iconLibrary` and removes
 *    the import whose path contains `icon-placeholder`. The demo-side helper
 *    (components/icon-placeholder.tsx, renders Lucide) is not owned by any
 *    item and not shipped. Direct icon-library imports, placeholders missing
 *    a library, and placeholders used outside a JSX tag fail.
 * 4. Replace the `cn-*` style tokens in every string literal with the classes
 *    of one shadcn style (src/registry/styles/style-<name>.css), the same way
 *    shadcn builds its own styles.
 * 5. Write the sources and registry.json to a staging directory per output,
 *    then run `shadcn build`:
 *    - public/r and public/r/<version>: the default style
 *    - public/r/<style> and public/r/<version>/<style>: each style, so a
 *      `{style}` registry URL follows the `style` in the user's components.json
 *
 * Usage (from apps/web): bun scripts/build-registry.ts [--base-url http://localhost:4000]
 */

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { $ } from "bun";
import { registryItemSchema, registrySchema } from "shadcn/schema";
import { createStyleMap } from "shadcn/utils";
import { twMerge } from "tailwind-merge";
import ts from "typescript";

const ROOT = resolve(import.meta.dir, "../../..");
const WEB = join(ROOT, "apps/web");
const ALIAS = "@/registry/base-nova/";
const STOCK_PREFIX = "@sparkyidea/ui/components/";
const SOURCE_FILE = /\.(ts|tsx)$/;
const EXACT_VERSION = /^\d/;
const JSON_SUFFIX = /\.json$/;
const WHITESPACE = /\s+/;
const TOKEN_PREFIX = "cn-";
/** Demo-side `IconPlaceholder`; the CLI strips its import on install. */
const ICON_PLACEHOLDER = "components/icon-placeholder.tsx";
const ICON_PLACEHOLDER_SPEC = `${ALIAS}components/icon-placeholder`;
/**
 * Icon libraries of the shadcn CLI icon transform (`iconLibraries` in
 * shadcn/icons) and the packages a registry file must not import directly.
 */
const ICON_LIBRARIES: Record<string, string[]> = {
  lucide: ["lucide-react"],
  tabler: ["@tabler/icons-react"],
  hugeicons: ["@hugeicons/react", "@hugeicons/core-free-icons"],
  phosphor: ["@phosphor-icons/react"],
  remixicon: ["@remixicon/react"],
};
const ICON_PACKAGES = new Set(Object.values(ICON_LIBRARIES).flat());
/** Tokens the shadcn CLI resolves when it installs a file. */
const CLI_TOKENS = new Set([
  "cn-menu-target",
  "cn-menu-translucent",
  "cn-logical-sides",
  "cn-rtl-flip",
  "cn-font-heading",
]);

interface MetadataItem {
  css?: boolean;
  description: string;
  files: string[];
  name: string;
  title: string;
  type: string;
}

interface Metadata {
  /** shadcn style served at the unprefixed URLs, e.g. `base-nova`. */
  defaultStyle: string;
  homepage: string;
  items: MetadataItem[];
  name: string;
  registryRoot: string;
  /** Directory with one `style-<name>.css` token map per entry of `styles`. */
  styleMaps: string;
  /** shadcn styles with their own build, e.g. `base-nova`, `base-luma`. */
  styles: string[];
  stylesSource: string;
  version: string;
}

const args = process.argv.slice(2);
const baseUrlArg = args.indexOf("--base-url");
const metadata: Metadata = JSON.parse(
  readFileSync(join(WEB, "registry.metadata.json"), "utf8")
);
const baseUrl = (
  baseUrlArg >= 0 ? args[baseUrlArg + 1] : metadata.homepage
)?.replace(/\/$/, "");
if (!baseUrl) {
  throw new Error("--base-url needs a value");
}

const registryRoot = join(WEB, metadata.registryRoot);
const rootManifest = JSON.parse(
  readFileSync(join(ROOT, "package.json"), "utf8")
);
const catalog: Record<string, string> = rootManifest.workspaces.catalog;

/** Packages the consumer app already provides. */
const PROVIDED = new Set(["react", "react-dom"]);

const errors: string[] = [];

// ---------------------------------------------------------------------------
// File ownership
// ---------------------------------------------------------------------------

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return name === "__tests__" ? [] : listFiles(path);
    }
    return SOURCE_FILE.test(name) ? [path] : [];
  });
}

const allFiles = listFiles(registryRoot)
  .map((file) => relative(registryRoot, file))
  .filter((file) => file !== ICON_PLACEHOLDER);

function matches(pattern: string, file: string): boolean {
  if (pattern.endsWith("/")) {
    return file.startsWith(pattern);
  }
  if (pattern.endsWith("/*.tsx") || pattern.endsWith("/*.ts")) {
    const dir = pattern.slice(0, pattern.lastIndexOf("/") + 1);
    const ext = pattern.slice(pattern.lastIndexOf("."));
    return (
      file.startsWith(dir) &&
      !file.slice(dir.length).includes("/") &&
      file.endsWith(ext)
    );
  }
  return file === pattern;
}

const owner = new Map<string, string>();
const itemFiles = new Map<string, string[]>();
for (const item of metadata.items) {
  const files = allFiles.filter((file) =>
    item.files.some((pattern) => matches(pattern, file))
  );
  if (item.files.length > 0 && files.length === 0) {
    errors.push(`${item.name}: no files match ${item.files.join(", ")}`);
  }
  for (const file of files) {
    const previous = owner.get(file);
    if (previous) {
      errors.push(`${file} is owned by both ${previous} and ${item.name}`);
    }
    owner.set(file, item.name);
  }
  itemFiles.set(item.name, files);
}
for (const file of allFiles) {
  if (!owner.has(file)) {
    errors.push(`${file} is not owned by any registry item`);
  }
}

// ---------------------------------------------------------------------------
// Import analysis
// ---------------------------------------------------------------------------

function resolveRegistryImport(spec: string): string | undefined {
  const base = spec.slice(ALIAS.length);
  for (const candidate of [`${base}.ts`, `${base}.tsx`]) {
    if (owner.has(candidate)) {
      return candidate;
    }
  }
}

function packageName(spec: string): string {
  const parts = spec.split("/");
  return spec.startsWith("@") ? `${parts[0]}/${parts[1]}` : (parts[0] ?? spec);
}

const workspaceExports = new Map<
  string,
  { exports: string[]; version: string }
>();
for (const dir of readdirSync(join(ROOT, "packages"))) {
  const manifestPath = join(ROOT, "packages", dir, "package.json");
  if (!existsSync(manifestPath)) {
    continue;
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  workspaceExports.set(manifest.name, {
    exports: Object.keys(manifest.exports ?? {}),
    version: manifest.private ? "" : manifest.version,
  });
}

function npmRange(name: string): string | undefined {
  const workspace = workspaceExports.get(name);
  if (workspace) {
    return workspace.version || undefined;
  }
  const version = catalog[name];
  if (!version) {
    return;
  }
  return EXACT_VERSION.test(version) ? `^${version}` : version;
}

interface Analysis {
  content: string;
  dependencies: Set<string>;
  itemDependencies: Set<string>;
  stockDependencies: Set<string>;
}

/** Record an npm import; workspace packages must use a public export. */
function addPackage(file: string, spec: string, result: Analysis) {
  const name = packageName(spec);
  const workspace = workspaceExports.get(name);
  if (workspace) {
    const subpath = `.${spec.slice(name.length)}`;
    if (!workspace.version) {
      errors.push(`${file}: imports private workspace package "${name}"`);
    } else if (!workspace.exports.includes(subpath)) {
      errors.push(`${file}: "${spec}" is not a public export of ${name}`);
    }
  }
  if (PROVIDED.has(name)) {
    return;
  }
  const range = npmRange(name);
  if (range) {
    result.dependencies.add(`${name}@${range}`);
  } else {
    errors.push(`${file}: no pinned version for "${name}"`);
  }
}

/** Classify one import; returns the specifier to write in the payload. */
function addImport(
  file: string,
  item: string,
  spec: string,
  result: Analysis
): string {
  if (spec.startsWith(".")) {
    errors.push(`${file}: relative import "${spec}"; use "${ALIAS}..."`);
    return spec;
  }
  if (spec === ICON_PLACEHOLDER_SPEC) {
    return spec;
  }
  if (ICON_PACKAGES.has(packageName(spec))) {
    errors.push(`${file}: imports "${spec}"; use <IconPlaceholder> instead`);
    return spec;
  }
  if (spec.startsWith(ALIAS)) {
    const target = resolveRegistryImport(spec);
    const targetOwner = target ? owner.get(target) : undefined;
    if (!targetOwner) {
      errors.push(`${file}: unresolved registry import "${spec}"`);
    } else if (targetOwner !== item) {
      result.itemDependencies.add(targetOwner);
    }
    return spec;
  }
  if (spec.startsWith(STOCK_PREFIX)) {
    const name = spec.slice(STOCK_PREFIX.length);
    result.stockDependencies.add(name);
    return `${ALIAS}ui/${name}`;
  }
  if (spec === "@/lib/utils" || spec === "@sparkyidea/ui/lib/utils") {
    result.stockDependencies.add("utils");
    return "@/lib/utils";
  }
  if (spec.startsWith("@/")) {
    errors.push(`${file}: app-only import "${spec}"`);
    return spec;
  }
  addPackage(file, spec, result);
  return spec;
}

function analyze(file: string, item: string): Analysis {
  const source = readFileSync(join(registryRoot, file), "utf8");
  const result: Analysis = {
    content: source,
    dependencies: new Set(),
    itemDependencies: new Set(),
    stockDependencies: new Set(),
  };
  checkIcons(file, source);
  const { importedFiles } = ts.preProcessFile(source, true, true);
  for (const { fileName: spec } of importedFiles) {
    const rewritten = addImport(file, item, spec, result);
    if (rewritten !== spec) {
      result.content = result.content.replaceAll(`"${spec}"`, `"${rewritten}"`);
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

/** The placeholder import must be exactly `import { IconPlaceholder }`. */
function checkPlaceholderImport(file: string, node: ts.ImportDeclaration) {
  const bindings = node.importClause?.namedBindings;
  const names =
    bindings && ts.isNamedImports(bindings)
      ? bindings.elements.map((element) => element.getText())
      : [];
  if (
    node.importClause?.isTypeOnly ||
    node.importClause?.name ||
    names.join() !== "IconPlaceholder"
  ) {
    errors.push(
      `${file}: import only { IconPlaceholder } from "${ICON_PLACEHOLDER_SPEC}"`
    );
  }
}

/** Every library needs a string literal, or the CLI leaves it unresolved. */
function checkPlaceholderElement(file: string, node: ts.JsxSelfClosingElement) {
  const literals = new Set(
    node.attributes.properties.flatMap((attribute) =>
      ts.isJsxAttribute(attribute) &&
      attribute.initializer &&
      ts.isStringLiteral(attribute.initializer) &&
      attribute.initializer.text
        ? [attribute.name.getText()]
        : []
    )
  );
  const missing = Object.keys(ICON_LIBRARIES).filter(
    (library) => !literals.has(library)
  );
  if (missing.length > 0) {
    errors.push(
      `${file}: <IconPlaceholder> needs string literals for ${missing.join(", ")}`
    );
  }
}

/** Check that the CLI icon transform can rewrite every IconPlaceholder. */
function checkIcons(file: string, source: string) {
  if (!source.includes("IconPlaceholder")) {
    return;
  }
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const visit = (node: ts.Node) => {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      node.moduleSpecifier.text === ICON_PLACEHOLDER_SPEC
    ) {
      checkPlaceholderImport(file, node);
      return;
    }
    if (ts.isIdentifier(node) && node.text === "IconPlaceholder") {
      const parent = node.parent;
      if (ts.isJsxSelfClosingElement(parent) && parent.tagName === node) {
        checkPlaceholderElement(file, parent);
      } else {
        errors.push(
          `${file}: IconPlaceholder is only rewritten as a self-closing JSX element`
        );
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
}

// ---------------------------------------------------------------------------
// Style tokens
// ---------------------------------------------------------------------------

type StyleMap = Record<string, string>;

function readStyleMap(style: string): StyleMap {
  const name = style.slice(style.indexOf("-") + 1);
  const path = join(WEB, metadata.styleMaps, `style-${name}.css`);
  if (!existsSync(path)) {
    throw new Error(`style ${style}: ${relative(WEB, path)} not found`);
  }
  return createStyleMap(readFileSync(path, "utf8"));
}

if (!metadata.styles.includes(metadata.defaultStyle)) {
  throw new Error(`defaultStyle ${metadata.defaultStyle} is not in styles`);
}
const styleMaps = new Map(
  metadata.styles.map((style) => [style, readStyleMap(style)])
);
const usedTokens = new Set<string>();

/** Replace the style tokens of one class string; literal classes win. */
function resolveClasses(
  file: string,
  style: string,
  styleMap: StyleMap,
  text: string
): string {
  const classes = text.split(WHITESPACE).filter(Boolean);
  const isToken = (name: string) =>
    name.startsWith(TOKEN_PREFIX) && !CLI_TOKENS.has(name);
  const tokens = classes.filter(isToken);
  const applied = tokens.map((token) => {
    usedTokens.add(token);
    const value = styleMap[token];
    if (value === undefined) {
      errors.push(`${file}: style ${style} has no rule for "${token}"`);
    }
    return value ?? "";
  });
  const literal = classes.filter((name) => !isToken(name));
  return twMerge(...applied, ...literal);
}

/** Inline one style into a source file. */
function applyStyle(file: string, source: string, style: string): string {
  const styleMap = styleMaps.get(style);
  if (!styleMap) {
    throw new Error(`style ${style} is not listed in registry.metadata.json`);
  }
  const sourceFile = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const edits: { end: number; start: number; text: string }[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      node.text.includes(TOKEN_PREFIX)
    ) {
      const text = resolveClasses(file, style, styleMap, node.text);
      if (text !== node.text) {
        // Keep the quotes; class names never contain them.
        edits.push({
          start: node.getStart() + 1,
          end: node.getEnd() - 1,
          text,
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  const result = edits
    .sort((a, b) => b.start - a.start)
    .reduce(
      (content, edit) =>
        content.slice(0, edit.start) + edit.text + content.slice(edit.end),
      source
    );
  const leftover = result
    .split(WHITESPACE)
    .find((word) => word.startsWith(TOKEN_PREFIX) && !CLI_TOKENS.has(word));
  if (leftover) {
    errors.push(`${file}: "${leftover}" is outside a plain string literal`);
  }
  return result;
}

// ---------------------------------------------------------------------------
// CSS tokens
// ---------------------------------------------------------------------------

function readVars(css: string, selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) {
    throw new Error(`${selector} block not found in ${metadata.stylesSource}`);
  }
  const block = css.slice(start, css.indexOf("\n}", start));
  const vars: Record<string, string> = {};
  for (const match of block.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)) {
    const [, name, value] = match;
    if (name && value) {
      vars[name] = value.trim();
    }
  }
  return vars;
}

function pick(
  vars: Record<string, string>,
  pattern: RegExp
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(vars).filter(([name]) => pattern.test(name))
  );
}

const css = readFileSync(join(WEB, metadata.stylesSource), "utf8");
const TOKEN = /^(badge|chart)-/;
const cssVars = {
  theme: pick(readVars(css, "@theme inline"), /^color-(badge|chart)-/),
  light: pick(readVars(css, ":root"), TOKEN),
  dark: pick(readVars(css, ".dark"), TOKEN),
};

// ---------------------------------------------------------------------------
// Assemble items
// ---------------------------------------------------------------------------

function fileType(file: string): string {
  if (file.startsWith("ui/")) {
    return "registry:ui";
  }
  if (file.startsWith("lib/")) {
    return "registry:lib";
  }
  if (file.startsWith("hooks/")) {
    return "registry:hook";
  }
  return "registry:component";
}

const stageBase = join(WEB, ".registry-build");
rmSync(stageBase, { force: true, recursive: true });

function buildRegistry(
  style: string,
  stageRoot: string,
  itemUrl: (name: string) => string
) {
  const items = metadata.items.map((meta) => {
    const dependencies = new Set<string>();
    const registryDependencies = new Set<string>();
    const files = (itemFiles.get(meta.name) ?? []).map((file) => {
      const analysis = analyze(file, meta.name);
      for (const dep of analysis.dependencies) {
        dependencies.add(dep);
      }
      for (const dep of analysis.stockDependencies) {
        registryDependencies.add(dep);
      }
      for (const dep of analysis.itemDependencies) {
        registryDependencies.add(itemUrl(dep));
      }
      const stagedPath = join("registry/base-nova", file);
      mkdirSync(dirname(join(stageRoot, stagedPath)), { recursive: true });
      writeFileSync(
        join(stageRoot, stagedPath),
        applyStyle(file, analysis.content, style)
      );
      return { path: stagedPath, type: fileType(file) };
    });
    // Every item with markup needs the DataView colour tokens.
    if (files.length > 0 && meta.name !== "dataview-styles") {
      registryDependencies.add(itemUrl("dataview-styles"));
    }
    return registryItemSchema.parse({
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: meta.name,
      type: meta.type,
      title: meta.title,
      description: meta.description,
      dependencies: [...dependencies].sort(),
      registryDependencies: [...registryDependencies].sort(),
      files,
      ...(meta.css ? { cssVars } : {}),
    });
  });

  return registrySchema.parse({
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: metadata.name,
    homepage: metadata.homepage,
    items,
  });
}

function findCycles(
  registry: ReturnType<typeof buildRegistry>,
  prefix: string
) {
  const graph = new Map(
    registry.items.map((item) => [
      item.name,
      (item.registryDependencies ?? [])
        .filter((dep) => dep.startsWith(prefix))
        .map((dep) => dep.slice(prefix.length).replace(JSON_SUFFIX, "")),
    ])
  );
  const state = new Map<string, "visiting" | "done">();
  const visit = (name: string, path: string[]) => {
    if (state.get(name) === "done") {
      return;
    }
    if (state.get(name) === "visiting") {
      errors.push(`dependency cycle: ${[...path, name].join(" -> ")}`);
      return;
    }
    state.set(name, "visiting");
    for (const dep of graph.get(name) ?? []) {
      visit(dep, [...path, name]);
    }
    state.set(name, "done");
  };
  for (const name of graph.keys()) {
    visit(name, []);
  }
}

function outputsFor(style: string, dir: string) {
  return [
    { dir: `public/r${dir}`, prefix: `${baseUrl}/r${dir}/`, style },
    {
      dir: `public/r/${metadata.version}${dir}`,
      prefix: `${baseUrl}/r/${metadata.version}${dir}/`,
      style,
    },
  ];
}

// The default style first: registry.json documents its latest output.
const outputs = [
  ...outputsFor(metadata.defaultStyle, ""),
  ...metadata.styles.flatMap((style) => outputsFor(style, `/${style}`)),
].map((output, index) => ({
  ...output,
  stageRoot: join(stageBase, String(index)),
}));

const registries = outputs.map(({ prefix, stageRoot, style }) =>
  buildRegistry(style, stageRoot, (name) => `${prefix}${name}.json`)
);
findCycles(
  registries[0] as ReturnType<typeof buildRegistry>,
  outputs[0]?.prefix ?? ""
);

for (const [style, styleMap] of styleMaps) {
  for (const token of Object.keys(styleMap)) {
    if (!usedTokens.has(token)) {
      errors.push(
        `style ${style}: "${token}" is not used by any registry file`
      );
    }
  }
}

if (errors.length > 0) {
  console.error(
    `Registry build failed:\n- ${[...new Set(errors)].join("\n- ")}`
  );
  process.exit(1);
}

// registry.json in apps/web documents the latest default-style registry
writeFileSync(
  join(WEB, "registry.json"),
  `${JSON.stringify(registries[0], null, 2)}\n`
);

async function buildOutput(index: number) {
  const { stageRoot } = outputs[index] as (typeof outputs)[number];
  writeFileSync(
    join(stageRoot, "registry.json"),
    `${JSON.stringify(registries[index], null, 2)}\n`
  );
  await $`bunx shadcn build registry.json --output out`.cwd(stageRoot).quiet();
}
await Promise.all(outputs.map((_, index) => buildOutput(index)));

rmSync(join(WEB, "public/r"), { force: true, recursive: true });
for (const { dir, stageRoot } of outputs) {
  cpSync(join(stageRoot, "out"), join(WEB, dir), { recursive: true });
}
rmSync(stageBase, { force: true, recursive: true });

console.log(
  `Built ${metadata.items.length} registry items for ${baseUrl}: ${metadata.styles.join(", ")} (latest and ${metadata.version}).`
);
