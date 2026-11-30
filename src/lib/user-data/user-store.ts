// A small per-user store on top of localStorage, for demo data. Each store
// keeps one JSON value per logged-in user. A real API can replace this file
// later; components only use read, write and the hook below.
import { useSyncExternalStore } from "react";
import { getCurrentUser, subscribeAuth } from "@/lib/auth/demo-auth";

export type UserStore<T> = {
  read: () => T;
  write: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
  getServerSnapshot: () => T;
};

export function createUserStore<T>(base: string, empty: T): UserStore<T> {
  let cache: { userId: string; value: T } | null = null;
  const listeners = new Set<() => void>();
  const keyFor = (userId: string) => `${base}.${userId}`;

  const read = (): T => {
    const user = getCurrentUser();
    if (!user) return empty;
    if (cache?.userId === user.id) return cache.value;
    let value = empty;
    try {
      const raw = window.localStorage.getItem(keyFor(user.id));
      if (raw) value = JSON.parse(raw) as T;
    } catch {
      // Unreadable storage counts as empty.
    }
    cache = { userId: user.id, value };
    return value;
  };

  const write = (next: T) => {
    const user = getCurrentUser();
    if (!user) return;
    cache = { userId: user.id, value: next };
    try {
      window.localStorage.setItem(keyFor(user.id), JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the value then lasts until reload.
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const offAuth = subscribeAuth(() => {
      cache = null;
      listener();
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith(base)) {
        cache = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      offAuth();
      window.removeEventListener("storage", onStorage);
    };
  };

  return { read, write, subscribe, getServerSnapshot: () => empty };
}

export function useUserStore<T>(store: UserStore<T>): T {
  return useSyncExternalStore(
    store.subscribe,
    store.read,
    store.getServerSnapshot,
  );
}
