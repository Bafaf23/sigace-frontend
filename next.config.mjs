import { readFileSync } from "fs";
import { join } from "path";

const packageJson = JSON.parse(
  readFileSync(join(process.cwd(), "package.json"), "utf8"),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.provenzapro.com",
      },
      {
        protocol: "https",
        hostname: "pub-133d60caf0c346d9bd682d3fa8a1b6f9.r2.dev",
      },
    ],
  },
};

export default nextConfig;
