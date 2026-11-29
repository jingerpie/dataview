import "@sparkyidea/env/web";
import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const withMDX = createMDX();

/** A shadcn style name: `base-nova`, `radix-luma`, `new-york`, `default`. */
const SHADCN_STYLE =
  "base-[a-z0-9-]+|radix-[a-z0-9-]+|new-york[a-z0-9-]*|default";

const config: NextConfig = {
  typedRoutes: true,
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
