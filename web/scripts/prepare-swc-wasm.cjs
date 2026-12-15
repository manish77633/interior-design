const { cpSync, mkdirSync } = require("node:fs");
const { dirname, join } = require("node:path");

const source = dirname(require.resolve("@next/swc-wasm-nodejs"));
const nextRoot = dirname(require.resolve("next/package.json"));

// Next.js looks here when the host cannot load its native SWC binary.
const fallback = join(nextRoot, "wasm", "@next", "swc-wasm-nodejs");
mkdirSync(fallback, { recursive: true });
cpSync(source, fallback, { recursive: true });
