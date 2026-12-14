import { ClientResponseError, type BaseAuthStore } from "pocketbase";

export function clearInvalidWebSession(store: BaseAuthStore) {
  // El SDK adjunta cualquier token almacenado, incluso al iniciar sesión.
  if (store.token && (!store.isValid || !store.record?.id)) {
    store.clear();
  }
}

export function clearRejectedWebSession(store: BaseAuthStore, token: string, error: unknown) {
  if (error instanceof ClientResponseError && error.status === 401 && store.token === token) {
    store.clear();
    return true;
  }
  return false;
}
