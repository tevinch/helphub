import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const files = process.argv.slice(2);
if (files.length === 0) {
  throw new Error("Usage: node merge-ffi.mjs <manifest.json> [manifest.json ...]");
}

const supportedKeys = new Set(["ffi_format", "functions", "libraries", "system_libraries"]);
const names = new Set();
const symbols = new Set();
const archives = new Set();
const systemLibraries = new Set();
const merged = { ffi_format: 1, functions: [], libraries: [], system_libraries: [] };

for (const file of files) {
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  if (
    manifest?.ffi_format !== 1 ||
    Object.keys(manifest).some((key) => !supportedKeys.has(key)) ||
    !Array.isArray(manifest.functions) ||
    !Array.isArray(manifest.libraries ?? []) ||
    !Array.isArray(manifest.system_libraries ?? [])
  ) {
    throw new Error(`${file}: expected a format 1 FFI manifest`);
  }

  for (const binding of manifest.functions) {
    if (names.has(binding.name) || symbols.has(binding.symbol)) {
      throw new Error(`${file}: Duplicate FFI binding ${binding.name} (${binding.symbol})`);
    }
    names.add(binding.name);
    symbols.add(binding.symbol);
    merged.functions.push(binding);
  }

  for (const archive of manifest.libraries ?? []) {
    archives.add(resolve(dirname(file), archive));
  }
  for (const library of manifest.system_libraries ?? []) {
    systemLibraries.add(library);
  }
}

merged.libraries = [...archives];
merged.system_libraries = [...systemLibraries];
process.stdout.write(JSON.stringify(merged, null, 2) + "\n");
