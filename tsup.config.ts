import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    client: "src/client.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2021",
  // Keep everything external: the server entry depends on fireclass-js +
  // firebase-admin, and the client entry must stay dependency-free.
  external: [
    "@dharayush7/fireclass-js",
    "firebase-admin",
    "next",
    "server-only",
    "class-validator",
    "class-transformer",
  ],
});
