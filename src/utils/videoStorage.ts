import type { ChapterId } from "../data/chapters";

export interface StoredLocalVideo {
  chapterId: ChapterId;
  blob: Blob;
  fileName: string;
  updatedAt: number;
}

export type ResolvedVideoSource =
  | { kind: "video"; src: string; label: string; isLocalFile: boolean }
  | { kind: "iframe"; embedUrl: string; label: string; isLocalFile: false };

const DB_NAME = "tay_quang_ngai_videos_db";
const STORE_NAME = "chapter_videos";
const DB_VERSION = 1;

function openVideoDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB không khả dụng."));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "chapterId" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalVideo(chapterId: ChapterId, file: File): Promise<void> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    const record: StoredLocalVideo = {
      chapterId,
      blob: file,
      fileName: file.name,
      updatedAt: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function deleteLocalVideo(chapterId: ChapterId): Promise<void> {
  const db = await openVideoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(chapterId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function loadAllLocalVideos(): Promise<StoredLocalVideo[]> {
  try {
    const db = await openVideoDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredLocalVideo[]) || []);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return [];
  }
}

/**
 * Safely parses a user-provided video URL (YouTube, Google Drive, or direct MP4/WebM URL).
 * Rejects non-http(s) URLs.
 */
export function parseExternalVideoUrl(rawUrl: string): ResolvedVideoSource | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  // YouTube standard, shorts, embed, or youtu.be
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.slice(1).split("/")[0] || "";
    } else if (parsed.pathname.startsWith("/shorts/")) {
      videoId = parsed.pathname.split("/")[2] || "";
    } else if (parsed.pathname.startsWith("/embed/")) {
      videoId = parsed.pathname.split("/")[2] || "";
    } else {
      videoId = parsed.searchParams.get("v") || "";
    }
    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        kind: "iframe",
        embedUrl: `https://www.youtube.com/embed/${videoId}?rel=0`,
        label: "Video YouTube",
        isLocalFile: false,
      };
    }
  }

  // Google Drive shared video link: /file/d/<FILE_ID>/view or ?id=<FILE_ID>
  if (host === "drive.google.com") {
    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    const idParam = parsed.searchParams.get("id");
    const fileId = fileMatch?.[1] || idParam || "";
    if (/^[a-zA-Z0-9_-]{10,80}$/.test(fileId)) {
      return {
        kind: "iframe",
        embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        label: "Video Google Drive",
        isLocalFile: false,
      };
    }
  }

  // Direct MP4 / WebM / MOV / stream link
  return {
    kind: "video",
    src: parsed.toString(),
    label: parsed.pathname.split("/").pop() || "Link video trực tiếp",
    isLocalFile: false,
  };
}
