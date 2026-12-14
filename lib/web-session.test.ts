import assert from "node:assert/strict";
import test from "node:test";
import PocketBase, { BaseAuthStore, ClientResponseError } from "pocketbase";
import { clearInvalidWebSession, clearRejectedWebSession } from "./web-session.ts";

const user = { id: "demo", collectionName: "users", collectionId: "_pb_users_auth_" };
const token = (exp: number) => `test.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.test`;
const current = token(Math.floor(Date.now() / 1000) + 3600);

test("el ingreso web omite el token vencido y consulta el perfil con la nueva sesión", async () => {
  const pb = new PocketBase("http://localhost:8090", new BaseAuthStore());
  pb.authStore.save(token(1), user);
  const headers: (string | null)[] = [];
  const mock: typeof fetch = async (url, init) => {
    headers.push(new Headers(init?.headers).get("authorization"));
    return Response.json(String(url).endsWith("/auth-with-password") ? { token: current, record: user } : user);
  };

  clearInvalidWebSession(pb.authStore);
  await pb.collection("users").authWithPassword("demo@example.test", "test", { fetch: mock });
  await pb.collection("users").getOne(user.id, { fetch: mock });
  assert.deepEqual(headers, [null, current]);
});

test("una sesión incompleta se descarta y una válida se conserva", () => {
  const store = new BaseAuthStore();
  store.save(current, null);
  clearInvalidWebSession(store);
  assert.equal(store.token, "");
  store.save(current, user);
  clearInvalidWebSession(store);
  assert.equal(store.token, current);
});

test("solo un 401 del perfil de la sesión actual cierra la sesión web", () => {
  const store = new BaseAuthStore();
  store.save(current, user);
  const rejected = new ClientResponseError({ status: 401 });
  assert.equal(clearRejectedWebSession(store, token(1), rejected), false);
  assert.equal(clearRejectedWebSession(store, current, new ClientResponseError({ status: 503 })), false);
  assert.equal(clearRejectedWebSession(store, current, new TypeError("offline")), false);
  assert.equal(store.token, current);
  assert.equal(clearRejectedWebSession(store, current, rejected), true);
  assert.equal(store.token, "");
  assert.equal(store.record, null);
});
