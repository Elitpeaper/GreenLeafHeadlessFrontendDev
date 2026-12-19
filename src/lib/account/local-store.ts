/**
 * The single IndexedDB store shared by the local account and forum adapters (K-370 §3.3, K-372 §6.4).
 * Only src/lib/account/local-adapter.ts and src/lib/forum/local-adapter.ts import this file; screens never do.
 * Lazily created so importing the module on the server (metadata helpers) never touches IndexedDB.
 */
import { createStore, del, entries, get, keys, set, type UseStore } from "idb-keyval";

let store: UseStore | null = null;
const s = (): UseStore => (store ??= createStore("gl-account", "kv"));

export const kvGet = <T>(key: string): Promise<T | undefined> => get<T>(key, s());
export const kvSet = (key: string, value: unknown): Promise<void> => set(key, value, s());
export const kvDel = (key: string): Promise<void> => del(key, s());
export const kvKeys = (): Promise<string[]> => keys<string>(s());
export const kvEntries = (): Promise<[string, unknown][]> => entries<string, unknown>(s());

/** Cross-tab ping (profile / avatar / sign-out changes). */
export const CHANNEL = "gl-account";
export function broadcast(message: string): void {
  try {
    const ch = new BroadcastChannel(CHANNEL);
    ch.postMessage(message);
    ch.close();
  } catch {
    /* no BroadcastChannel: the storage event of the session hint covers sign-in/out */
  }
}
