import type { NextConfig } from "next";

/** Builds to plain files in `out/`, for Azure Static Web Apps or any file host. */
const config: NextConfig = {
  output: "export",
  // /work/name/index.html, so an address never clashes with its own data folder.
  trailingSlash: true,
  turbopack: { root: import.meta.dirname },
};

export default config;
