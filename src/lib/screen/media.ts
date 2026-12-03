// Pictures and videos for the screen display, kept in this browser's own database (IndexedDB).
import { useEffect, useState } from "react";
import { newId } from "./show";

const STORE = "media";

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open("tmx-screen", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      // a full disk ends the transaction with an abort, not an error
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}

export async function saveMedia(file: Blob): Promise<string> {
  // asks the browser not to clear these files when the disk runs low
  void navigator.storage?.persist?.();
  const id = newId();
  await run("readwrite", (store) => store.put(file, id));
  return id;
}

export async function removeUnusedMedia(used: Set<string>) {
  const keys = await run("readonly", (store) => store.getAllKeys());
  for (const key of keys) {
    if (!used.has(String(key))) await run("readwrite", (store) => store.delete(key));
  }
}

/** Checks that this browser can show the file. Videos also give their length. */
export async function inspectFile(file: File): Promise<{ type: "image" | "video"; seconds: number | null } | null> {
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith("image/")) {
      const image = new Image();
      image.src = url;
      await image.decode();
      return { type: "image", seconds: null };
    }
    if (file.type.startsWith("video/")) {
      const video = document.createElement("video");
      video.preload = "metadata";
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = resolve;
        video.onerror = reject;
        video.src = url;
      });
      return { type: "video", seconds: Number.isFinite(video.duration) ? video.duration : null };
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// One address per file for as long as the window is open, so a looping show never piles them up
const urls = new Map<string, string>();

async function mediaUrl(id: string): Promise<string | null> {
  const known = urls.get(id);
  if (known) return known;
  const blob = await run<Blob | undefined>("readonly", (store) => store.get(id));
  if (!blob) return null;
  const url = urls.get(id) ?? URL.createObjectURL(blob);
  urls.set(id, url);
  return url;
}

/** An address for a saved file: undefined while it loads, null when it's missing */
export function useMediaUrl(id: string | null): string | null | undefined {
  const [loaded, setLoaded] = useState<{ id: string; url: string | null } | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    mediaUrl(id)
      .catch(() => null)
      .then((url) => {
        if (live) setLoaded({ id, url });
      });
    return () => {
      live = false;
    };
  }, [id]);
  if (!id) return null;
  return urls.get(id) ?? (loaded?.id === id ? loaded.url : undefined);
}
