import { existsSync } from "node:fs";

/** For scripts and tests. Next.js loads .env by itself. */
export function loadEnv() {
  for (const file of [".env", ".env.example"]) {
    // Values already set in the environment win over the files.
    if (existsSync(file)) process.loadEnvFile(file);
  }
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}
