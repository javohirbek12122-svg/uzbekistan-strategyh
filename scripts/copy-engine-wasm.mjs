import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "engine/nova-core/target/wasm32-unknown-unknown/release/nova_core.wasm");
const destination = resolve(root, "public/nova_core.wasm");

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
console.log("NOVA Rust/WASM core copied to public/nova_core.wasm");
