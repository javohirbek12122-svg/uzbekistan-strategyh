import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "engine/talqerin-core/target/wasm32-unknown-unknown/release/talqerin_core.wasm");
const destination = resolve(root, "public/talqerin_core.wasm");

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
console.log("TALQERIN Rust/WASM core copied to public/talqerin_core.wasm");
