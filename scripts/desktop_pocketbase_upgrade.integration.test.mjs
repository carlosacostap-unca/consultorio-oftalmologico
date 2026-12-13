import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import PocketBase from "pocketbase";
import { matchesPocketBaseRelease, sha256 } from "../desktop/pocketbase-release.mjs";
import { createVerifiedDesktopBackup, verifyDesktopBackup } from "../desktop/update-backup.mjs";

const previousHash = "8efc405aa35ae9dcb97efce196564d358f6bd82ab2fa8e2513792d29de06b1d8";
const email = "upgrade@example.invalid";
const password = randomBytes(32).toString("hex");

async function withServer(binary, profile, verify, initialize = false) {
  const flags = [
    "--dir", path.join(profile, "pocketbase/pb_data"),
    "--hooksDir", path.resolve("desktop/pocketbase/pb_hooks"),
    "--migrationsDir", path.resolve("desktop/pocketbase/pb_migrations"),
  ];
  const options = { windowsHide: true, cwd: profile, stdio: "ignore" };
  if (initialize) execFileSync(binary, ["superuser", "create", email, password, ...flags], options);
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const host = "127.0.0.1:" + socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  const server = spawn(binary, ["serve", "--http=" + host, ...flags], options);
  const exited = once(server, "exit");
  const pb = new PocketBase("http://" + host);
  try {
    for (let i = 0; ; i++) {
      assert.equal(server.exitCode, null, "PocketBase se cerró durante el arranque");
      if (await pb.health.check().then(() => true, () => false)) break;
      if (i >= 100) throw new Error("El servidor local no respondió");
      await delay(100);
    }
    await pb.collection("_superusers").authWithPassword(email, password);
    return await verify(pb);
  } finally {
    if (server.exitCode === null) server.kill();
    await exited;
  }
}

async function snapshot(pb) {
  const records = {};
  for (const name of ["pacientes", "sync_operations", "sync_conflicts"]) {
    records[name] = await pb.collection(name).getFullList({ sort: "id" });
    assert.equal(records[name].length, 1, name);
  }
  assert.equal(records.sync_operations[0].status, "pending");
  assert.equal(records.sync_conflicts[0].status, "open");
  return records;
}

// Usar sólo un motor anterior verificado y una base nueva. Nunca cargar .env ni perfiles reales.
test("actualiza desde PocketBase 0.39.6 y recupera la copia previa en otro perfil", { timeout: 90_000 }, async (t) => {
  const previous = path.resolve(process.env.PB_PREVIOUS_EXE || "pocketbase-0.39.6.exe");
  const current = path.resolve("desktop/pocketbase/pocketbase.exe");
  assert.equal(sha256(await readFile(previous)), previousHash, "Se requiere PocketBase 0.39.6 Windows x64");
  assert.ok(await matchesPocketBaseRelease(current));
  const root = await mkdtemp(path.join(tmpdir(), "consultorio-upgrade-"));
  t.after(() => rm(root, { recursive: true, force: true, maxRetries: 3 }));
  const profile = path.join(root, "profile");
  const restored = path.join(root, "restored");
  const device = "devicefixture01";
  await mkdir(path.join(profile, "pocketbase/pb_data"), { recursive: true });
  await mkdir(path.join(profile, "secure"));
  await writeFile(path.join(profile, "device.json"), JSON.stringify({ deviceId: device }));
  await writeFile(path.join(profile, "secure/fixture"), "synthetic");
  const headers = { "x-consultorio-device-id": device, "x-consultorio-actor-id": "actorfixture001" };
  const before = await withServer(previous, profile, async (pb) => {
    const patient = await pb.collection("pacientes").create({ nombre: "Prueba", apellido: "Sintético" }, { headers });
    const op = await pb.collection("sync_operations").getFirstListItem('status = "pending"');
    await pb.collection("sync_conflicts").create({
      operation_id: op.operation_id, entity: "pacientes", record_id: patient.id, kind: "concurrent_update",
      device_id: device, status: "open", local_snapshot: patient, central_snapshot: { nombre: "Central" },
    });
    return snapshot(pb);
  }, true);

  const backup = await createVerifiedDesktopBackup({ dataRoot: profile, sourceVersion: "0.1.18", targetVersion: "0.1.19" });
  await withServer(current, profile, async (pb) => {
    assert.deepEqual(await snapshot(pb), before);
    await pb.collection("pacientes").update(before.pacientes[0].id, { nombre: "Actualizado" }, { headers });
    assert.equal((await pb.collection("sync_operations").getFullList()).length, 2);
  });
  await verifyDesktopBackup(backup.directory);
  await cp(backup.directory, restored, { recursive: true });
  assert.deepEqual(await withServer(previous, restored, snapshot), before);
  for (const folder of [profile, restored]) {
    assert.equal(await readFile(path.join(folder, "device.json"), "utf8"), JSON.stringify({ deviceId: device }));
    assert.equal(await readFile(path.join(folder, "secure/fixture"), "utf8"), "synthetic");
  }
  await verifyDesktopBackup(backup.directory);
});
