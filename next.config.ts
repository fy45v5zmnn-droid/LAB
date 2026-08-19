import type { NextConfig } from "next";

// GitHub Pages serves this repo at /LAB/, so the production build (run by the
// GitHub Actions workflow) needs a basePath. Local dev keeps root-relative
// paths so `next dev` is unaffected.
const isGithubPagesBuild = process.env.GITHUB_PAGES_BUILD === "true";
const basePath = isGithubPagesBuild ? "/LAB" : "";

const nextConfig: NextConfig = {
  output: "export",
  // Emit foo/index.html instead of foo.html so plain static file servers
  // (GitHub Pages included) resolve directory URLs without relying on
  // extension-guessing.
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
