import type { NextConfig } from "next";
import { ChunkRetryPlugin } from "./src/lib/build/chunk-retry-plugin";

const isStaticExport = process.env.NEXT_OUTPUT === "export";
const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const basePath = configuredBasePath
  ? `/${configuredBasePath.replace(/^\/+|\/+$/g, "")}`
  : "";

const nextConfig: NextConfig = {
  output: isStaticExport ? "export" : "standalone",
  basePath: isStaticExport ? basePath : undefined,
  assetPrefix: isStaticExport ? basePath : undefined,
  images: isStaticExport ? { unoptimized: true } : undefined,
  reactStrictMode: true,

  // Retry failed chunk loads at the webpack level, before a ChunkLoadError reaches React's error
  // boundary. On a static export (GitHub Pages) a chunk fails for two reasons: a dropped
  // connection, which a delayed retry of the same URL fixes, and version skew (cached HTML asking
  // for a chunk a newer deploy renamed), which only a reload fixes. The plugin retries 3 times,
  // waits for the connection while offline, and reloads only when the retries fail online.
  // global-error.tsx and the inline chunk guard in layout.tsx handle anything that slips through.
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.plugins = config.plugins || [];
      // See src/lib/build/chunk-retry-plugin.ts for why the published retry plugin was replaced.
      config.plugins.push(new ChunkRetryPlugin({ maxRetries: 3, baseDelayMs: 500 }));
    }
    return config;
  },
};

export default nextConfig;
