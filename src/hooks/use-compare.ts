import { useMemo, useSyncExternalStore } from "react";
import { COMPARE_STORAGE_KEY, readCompare, writeCompare } from "@/lib/houses";
import { useSiteContent } from "@/lib/site-content";

/**
 * Спільний стор порівняння: одне джерело правди для всіх сторінок і вкладок.
 * Дані лежать у localStorage, а пишуться туди лише після дії користувача.
 */
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function getSnapshot() {
  cache ??= readCompare();
  return cache;
}

function setIds(next: string[]) {
  cache = next;
  writeCompare(next);
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== COMPARE_STORAGE_KEY) return;
    cache = null;
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompare() {
  const { houses } = useSiteContent();
  const stored = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  // false під час SSR і гідрації, щоб не блимав "порожній список"
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return useMemo(() => {
    // id видалених будинків не показуємо і не рахуємо
    const known = (list: string[]) => list.filter((id) => houses.some((h) => h.id === id));
    const ids = known(stored);

    return {
      ids,
      items: houses.filter((h) => ids.includes(h.id)),
      hydrated,
      has: (id: string) => ids.includes(id),
      add: (id: string) => {
        const current = known(getSnapshot());
        if (current.includes(id)) return;
        setIds([...current, id]);
      },
      remove: (id: string) => setIds(known(getSnapshot()).filter((x) => x !== id)),
      toggle: (id: string) => {
        const current = known(getSnapshot());
        setIds(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
      },
      clear: () => setIds([]),
    };
  }, [houses, stored, hydrated]);
}
