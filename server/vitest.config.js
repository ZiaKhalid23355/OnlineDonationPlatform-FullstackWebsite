import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // Each test file starts its own in-memory MongoDB; run them one at a time
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 120000,
  },
});
