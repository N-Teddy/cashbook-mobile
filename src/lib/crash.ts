import Constants from 'expo-constants';
import Storage from 'expo-sqlite/kv-store';
import { Platform } from 'react-native';
import { API_URL } from '@/api/client';

/**
 * Failures the app did not expect, told to the team through the API (POST /feedback/crash).
 * shortcut: JavaScript errors only and through our own API; native crashes show in the store's
 * console. Move to a crash service when the volume asks for grouping and charts.
 */
const KEY = 'crash';
const APP = `${Constants.expoConfig?.version ?? '?'} ${Platform.OS} ${Platform.Version}`;
/** Told once per app run: a screen that fails on every draw must not send a report per draw. */
const told = new Set<string>();

/** Kept on the phone first: a fatal error closes the app before any request can leave. */
export function keepCrash(error: unknown, where: string, fatal: boolean) {
  const e = error instanceof Error ? error : new Error(String(error));
  // Development errors are on the developer's screen already.
  if (__DEV__ || told.has(e.message)) return;
  told.add(e.message);
  try {
    Storage.setItemSync(
      KEY,
      JSON.stringify({
        message: e.message.slice(0, 500) || 'Error',
        stack: (e.stack ?? '').slice(0, 6000),
        where,
        app: APP.slice(0, 100),
        fatal,
        at: new Date().toISOString(),
      }),
    );
  } catch {
    return; // nowhere to keep it: nothing to send either
  }
  void sendCrash();
}

/** Sends the kept failure: at once when the app survived, at the next start when it did not. */
export async function sendCrash() {
  try {
    const body = Storage.getItemSync(KEY);
    if (!body) return;
    await fetch(`${API_URL}/feedback/crash`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    // Answered, even with a refusal: sent again it would be refused again.
    Storage.removeItemSync(KEY);
  } catch {
    // No connection: it stays for the next start.
  }
}

const previous = ErrorUtils.getGlobalHandler();
ErrorUtils.setGlobalHandler((error, isFatal) => {
  keepCrash(error, 'global', !!isFatal);
  previous(error, isFatal);
});
void sendCrash();
