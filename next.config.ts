import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // In development Next.js prints the arguments of every action, which can include passwords and keys.
  logging: { serverFunctions: false },
};

export default config;
