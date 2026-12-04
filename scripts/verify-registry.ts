/**
 * Build the shadcn registry against a local URL and install it with the real
 * shadcn CLI into clean Vite and Next.js fixtures.
 *
 * - registry-vite: default aliases; installs every registry item, then
 *   typechecks, builds, and server-renders two independent views.
 * - registry-next: non-default aliases (`@/shared/...`), nuqs URL state, and
 *   the Tabler icon library; installs the `base-luma` build of the table view
 *   and toolbar, then typechecks and builds.
 *
 * After `shadcn add`, no installed source may still reference the icon
 * placeholder, and every icon import must come from the fixture's
 * `iconLibrary` (lucide-react is not even installed in registry-next).
 *
 * The fixture themes start from the app theme with the DataView badge and
 * chart tokens removed, so the `dataview-styles` item must supply them.
 *
 * Usage: bun scripts/verify-registry.ts [fixture...]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { $, file as bunFile, serve } from "bun";
import {
  makeWorkDir,
  packPackages,
  prepareFixture,
  ROOT,
  typecheck,
} from "./lib/fixtures";

const WEB = join(ROOT, "apps/web");
const SHADCN = process.env.SHADCN_CLI ?? "shadcn@latest";

// What `shadcn init` installs, plus DataView's peer packages. Stock shadcn
// items assume class-variance-authority is already present. The icon package
// follows each fixture's `iconLibrary`.
const COMMON_DEPS = [
  "@base-ui/react",
  "@tanstack/react-query",
  "chrono-node",
  "class-variance-authority",
  "date-fns",
  "react",
  "react-dom",
  "shadcn",
  "tailwindcss",
  "tw-animate-css",
  "typescript",
  "zod",
  "@types/react",
  "@types/react-dom",
];

interface Fixture {
  css: string;
  deps: string[];
  /** Package of the `iconLibrary` in the fixture's components.json. */
  iconPackage: string;
  /** Registry items to install; empty means every item. */
  items: string[];
  /** Style build to install; omitted means the default URLs. */
  style?: string;
}

const FIXTURES: Record<string, Fixture> = {
  "registry-vite": {
    css: "src/index.css",
    iconPackage: "lucide-react",
    deps: [
      ...COMMON_DEPS,
      "lucide-react",
      "vite",
      "@vitejs/plugin-react",
      "@tailwindcss/vite",
      "@types/bun",
    ],
    items: [],
  },
  "registry-next": {
    css: "app/globals.css",
    iconPackage: "@tabler/icons-react",
    deps: [
      ...COMMON_DEPS,
      "@tabler/icons-react",
      "next",
      "nuqs",
      "@tailwindcss/postcss",
      "@types/node",
    ],
    items: ["table-view", "notion-toolbar"],
    style: "base-luma",
  },
};

/** Icon packages of the shadcn CLI icon transform. */
const ICON_PACKAGES = [
  "lucide-react",
  "@tabler/icons-react",
  "@hugeicons/react",
  "@hugeicons/core-free-icons",
  "@phosphor-icons/react",
  "@remixicon/react",
];
/** A placeholder element or an import of the placeholder module. */
const UNRESOLVED_ICON = /<IconPlaceholder\b|icon-placeholder["']/;
const SOURCE_FILE = /\.(ts|tsx)$/;
const SKIP_DIRS = new Set(["node_modules", ".next", "dist"]);

function listSources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return SKIP_DIRS.has(name) ? [] : listSources(path);
    }
    return SOURCE_FILE.test(name) ? [path] : [];
  });
}

/** Icon packages one source file imports. */
function iconImports(source: string): string[] {
  return ICON_PACKAGES.filter(
    (pkg) =>
      source.includes(`from "${pkg}"`) || source.includes(`from '${pkg}'`)
  );
}

/** The CLI resolved every IconPlaceholder to the fixture's icon library. */
function checkIcons(dir: string, iconPackage: string) {
  const sources = listSources(dir).map((path) => ({
    file: relative(dir, path),
    source: readFileSync(path, "utf8"),
  }));
  const problems = sources.flatMap(({ file, source }) => [
    ...(UNRESOLVED_ICON.test(source)
      ? [`${file}: unresolved IconPlaceholder`]
      : []),
    ...iconImports(source)
      .filter((pkg) => pkg !== iconPackage)
      .map((pkg) => `${file}: imports ${pkg}, expected ${iconPackage}`),
  ]);
  const importing = sources.filter(({ source }) =>
    iconImports(source).includes(iconPackage)
  ).length;
  if (importing === 0) {
    problems.push(`no installed file imports ${iconPackage}`);
  }
  if (problems.length > 0) {
    throw new Error(`Icon check failed in ${dir}:\n${problems.join("\n")}`);
  }
  console.log(`icons ok: ${importing} files import ${iconPackage}`);
}

const DATAVIEW_TOKEN = /^\s*--(color-)?(badge|chart)-/;

/** The app theme without DataView tokens and without monorepo @source lines. */
function baseTheme(): string {
  const css = readFileSync(
    join(ROOT, "packages/ui/src/styles/globals.css"),
    "utf8"
  );
  return `${css
    .split("\n")
    .filter((line) => !DATAVIEW_TOKEN.test(line))
    .filter((line) => !line.startsWith("@source"))
    .join("\n")
    .replace(
      '@import "tailwindcss";',
      '@import "tailwindcss";\n@import "shadcn/tailwind.css";'
    )}\n`;
}

const only = process.argv.slice(2);
const names = Object.keys(FIXTURES).filter(
  (name) => only.length === 0 || only.includes(name)
);

const work = makeWorkDir("dataview-registry-");
const tarballs = await packPackages(work);

const server = serve({
  port: 0,
  fetch(request) {
    const path = new URL(request.url).pathname;
    const file = bunFile(join(WEB, "public", path));
    return file.size > 0
      ? new Response(file)
      : new Response("Not found", { status: 404 });
  },
});
const baseUrl = `http://localhost:${server.port}`;

try {
  console.log(`Building registry for ${baseUrl}…`);
  await $`bun scripts/build-registry.ts --base-url ${baseUrl}`.cwd(WEB);
  const metadata = JSON.parse(
    readFileSync(join(WEB, "registry.metadata.json"), "utf8")
  );
  const allItems: string[] = metadata.items.map(
    (item: { name: string }) => item.name
  );

  for (const name of names) {
    const fixture = FIXTURES[name] as Fixture;
    const dir = await prepareFixture(name, work, tarballs, fixture.deps);
    writeFileSync(join(dir, fixture.css), baseTheme());
    const items = fixture.items.length > 0 ? fixture.items : allItems;
    const prefix = fixture.style
      ? `${baseUrl}/r/${fixture.style}`
      : `${baseUrl}/r`;
    const urls = items.map((item) => `${prefix}/${item}.json`);
    console.log(`shadcn add ${items.length} items…`);
    await $`bunx ${SHADCN} add ${urls} --yes --overwrite`.cwd(dir);
    checkIcons(dir, fixture.iconPackage);
    await typecheck(dir);
    await $`bun run verify`.cwd(dir);
  }
} finally {
  server.stop(true);
  // Restore the registry for the production URL
  await $`bun scripts/build-registry.ts`.cwd(WEB).quiet();
}

console.log(`\nAll registry fixtures passed: ${names.join(", ")}`);
