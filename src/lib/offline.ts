import Storage from 'expo-sqlite/kv-store';
import { setAnswerCache } from '@/api/client';

/** Past this many saved answers the store starts over. */
const MAX = 400;

function readKeys(): Set<string> {
  try {
    return new Set(Storage.getAllKeysSync());
  } catch {
    return new Set(); // an unreadable store only means nothing to read offline
  }
}
const keys = readKeys();

function empty() {
  keys.clear();
  try {
    Storage.clearSync();
  } catch {
    // Nothing to do: the next answers overwrite what is left.
  }
}

/**
 * Offline reading: the last answer of each GET, in an SQLite key-value file private to the app.
 * shortcut: protected by the app sandbox only and emptied as a whole past MAX answers; move to
 * SQLCipher or per-entry expiry when that stops being enough.
 */
setAnswerCache({
  get: (key) => {
    try {
      return Storage.getItemSync(key);
    } catch {
      return null;
    }
  },
  set: (key, value) => {
    if (keys.size >= MAX && !keys.has(key)) empty();
    keys.add(key);
    // Not awaited: saving must never slow a request down or fail it.
    Storage.setItem(key, value).catch(() => keys.delete(key));
  },
  clear: empty,
});
