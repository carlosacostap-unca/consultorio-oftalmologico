import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";

// Windows x64. Al cambiar de versión, contrastar el ZIP con checksums.txt
// del proveedor y calcular la huella del ejecutable extraído de ese ZIP.
export const version = "0.43.1";
export const archiveSha256 = "79083543857919f18bb53a946f1635393ddfa48d0d0d1914c43e6f611dc0e91f";
const executableSha256 = "0aba2c63e856fc85893d19f3a7517aeebadb109a8aec187f33c5239e39a05607";

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

export async function matchesPocketBaseRelease(file) {
  return sha256(await readFile(file)) === executableSha256;
}
