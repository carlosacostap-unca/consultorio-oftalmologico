import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { archiveSha256, matchesPocketBaseRelease, sha256, version } from "../pocketbase-release.mjs";

const archive = `pocketbase_${version}_windows_amd64.zip`;
const url = `https://ganigeorgiev.com/meta/pocketbase/pocketbase/download/v${version}/${archive}`;
const destination = fileURLToPath(new URL("../pocketbase/", import.meta.url));
const executable = path.join(destination, "pocketbase.exe");

async function download() {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!response.ok) throw new Error(`No se pudo descargar ${archive}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (sha256(bytes) !== archiveSha256) throw new Error(`SHA-256 incorrecto para ${archive}.`);

  // Conservar la versión anterior hasta verificar el reemplazo completo.
  const staging = await mkdtemp(path.join(destination, ".prepare-"));
  try {
    const zip = path.join(staging, archive);
    await writeFile(zip, bytes);
    await promisify(execFile)("tar.exe", ["-xf", zip, "-C", staging, "pocketbase.exe"], { windowsHide: true });
    const candidate = path.join(staging, "pocketbase.exe");
    if (!await matchesPocketBaseRelease(candidate)) throw new Error("Ejecutable PocketBase incorrecto.");
    await rename(candidate, executable);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

await mkdir(destination, { recursive: true });
const prepared = await matchesPocketBaseRelease(executable).catch((error) => {
  if (error.code === "ENOENT") return false;
  throw error;
});
if (!prepared) await download();
const marker = { version, archive, sha256: archiveSha256 };
await writeFile(path.join(destination, ".prepared-version.json"), JSON.stringify(marker, null, 2) + "\n");
console.log(`PocketBase ${version} verificado (${prepared ? "caché" : "descarga"}).`);
