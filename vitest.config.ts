import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const resolve = { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } };

export default defineConfig({
  test: {
    projects: [
      { resolve, test: { name: "unit", include: ["tests/unit/**/*.test.ts", "tests/workflow/**/*.test.ts"] } },
      {
        resolve,
        test: {
          name: "database",
          include: ["tests/isolation/**/*.test.ts", "tests/accounts/**/*.test.ts", "tests/runs/**/*.test.ts", "tests/builder/**/*.test.ts", "tests/connections/**/*.test.ts", "tests/publishing/**/*.test.ts", "tests/budget/**/*.test.ts", "tests/templates/**/*.test.ts"],
          globalSetup: ["tests/isolation/global-setup.ts"],
          fileParallelism: false,
        },
      },
    ],
  },
});
