import "@sparkyidea/env/web";
import { readFileSync } from "node:fs";
import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import { createStyleMap } from "shadcn/utils";

const withMDX = createMDX();

/** A shadcn style name: `base-nova`, `radix-luma`, `new-york`, `default`. */
const SHADCN_STYLE =
  "base-[a-z0-9-]+|radix-[a-z0-9-]+|new-york[a-z0-9-]*|default";

/** Token map of the default style, inlined into registry sources below. */
const STYLE_MAP = createStyleMap(
  readFileSync("src/registry/styles/style-nova.css", "utf8")
);

const config: NextConfig = {
  typedRoutes: true,
  turbopack: {
    rules: {
      "*.tsx": {
        condition: { path: /src\/registry\/base-nova\// },
        loaders: [
          {
            loader: "./scripts/style-token-loader.cjs",
            options: { styleMap: STYLE_MAP },
          },
        ],
      },
    },
  },
  reactCompiler: true,
  serverExternalPackages: ["@takumi-rs/image-response"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.shopifycdn.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "*.shopify.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/docs/:path*.mdx",
        destination: "/llms.mdx/docs/:path*",
      },
      // Registry URLs carry the shadcn style of the user's components.json
      // (`/r/{style}/{name}.json`). Styles with their own build are static
      // files in public/r/<style>; any other style gets the default build.
      {
        source: `/r/:style(${SHADCN_STYLE})/:name.json`,
        destination: "/r/:name.json",
      },
      {
        source: `/r/:version/:style(${SHADCN_STYLE})/:name.json`,
        destination: "/r/:version/:name.json",
      },
    ];
  },
};

export default withMDX(config);
