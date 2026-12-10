import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outfile = resolve(rootDir, "dist/vercel-api/index.mjs");

mkdirSync(dirname(outfile), { recursive: true });

await build({
  entryPoints: [resolve(rootDir, "apps/backend/src/app.ts")],
  outfile,
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  packages: "external",
  alias: {
    "@wastegrab/shared": resolve(rootDir, "libs/shared/types/src/index.ts"),
  },
  sourcemap: false,
});

console.log("Built Vercel API bundle at api/index.mjs");
