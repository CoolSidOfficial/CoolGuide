// Copies the shared category schema from ../ml_backend/schema (the single
// source of truth) into src/lib/schema. `--check` fails if the copy is stale.
//   npm run sync-schema      npm run check-schema
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, process.env.ML_BACKEND_DIR ?? "../ml_backend", "schema");
const target = join(root, "src", "lib", "schema");
const files = ["categories.json", "catalog.js"];
const check = process.argv.includes("--check");

if (!existsSync(source)) {
  console.error(`Schema source not found at ${source}. Set ML_BACKEND_DIR to the ml_backend checkout.`);
  process.exit(check ? 0 : 1); // don't fail CI where the sibling repo isn't checked out
}

let stale = [];
for (const f of files) {
  const want = readFileSync(join(source, f), "utf8");
  const path = join(target, f);
  const have = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (have === want) continue;
  if (check) stale.push(f);
  else {
    mkdirSync(target, { recursive: true });
    writeFileSync(path, want);
    console.log(`updated src/lib/schema/${f}`);
  }
}
if (check && stale.length) {
  console.error(`Stale schema copy: ${stale.join(", ")}. Run npm run sync-schema.`);
  process.exit(1);
}
if (check) console.log("Schema copy is up to date.");
