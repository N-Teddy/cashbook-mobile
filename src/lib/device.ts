import {
  Contact,
  ContactField,
  ContactsSortOrder,
  getPermissionsAsync,
  requestPermissionsAsync,
} from 'expo-contacts';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import { printToFileAsync } from 'expo-print';
import * as SecureStore from 'expo-secure-store';
import { shareAsync } from 'expo-sharing';
import { Platform } from 'react-native';
import { currentLang } from '@/i18n';
import { translate } from '@/i18n/translate';

/* ---------- System screens ---------- */

let outside = 0;
/** The app is behind a system screen it opened itself (photo picker, fingerprint, permission, share): nobody left. */
export const isOutside = () => outside > 0;
/** Run something that puts a system screen over the app. */
export async function outsideApp<T>(run: () => Promise<T>): Promise<T> {
  outside++;
  try {
    return await run();
  } finally {
    outside--;
  }
}

/* ---------- Biometrics ---------- */

/** The phone has a fingerprint/face sensor and the user enrolled one. */
export async function biometricsAvailable(): Promise<boolean> {
  try {
    return (
      (await LocalAuthentication.hasHardwareAsync()) &&
      (await LocalAuthentication.isEnrolledAsync())
    );
  } catch {
    return false;
  }
}

const pinKey = (profileId: string) => `pin_${profileId}`;
const pinOptions = (): SecureStore.SecureStoreOptions => ({
  requireAuthentication: true,
  authenticationPrompt: translate(currentLang(), 'device.biometricPrompt'),
});

/**
 * Biometric unlock: the API only unlocks a profile with its PIN (verify-pin), so the PIN is kept
 * in the keystore behind the OS biometric prompt and sent to verify-pin when the user authenticates.
 */
export async function rememberPin(profileId: string, pin: string): Promise<boolean> {
  try {
    await outsideApp(() => SecureStore.setItemAsync(pinKey(profileId), pin, pinOptions()));
    return true;
  } catch {
    return false;
  }
}

/** Shows the biometric prompt; null when cancelled, failed, or the key was invalidated by new enrolments. */
export async function recallPin(profileId: string): Promise<string | null> {
  try {
    return await outsideApp(() => SecureStore.getItemAsync(pinKey(profileId), pinOptions()));
  } catch {
    return null;
  }
}

export async function forgetPin(profileId: string): Promise<void> {
  await SecureStore.deleteItemAsync(pinKey(profileId)).catch(() => undefined);
}

/* ---------- Contacts ---------- */

export type PhoneContact = {
  id: string;
  name: string;
  phone: string | null;
  /** Thumbnail on this phone. */
  image: string | null;
};

/** The phone's contacts by name, to choose people from. null when access is refused. */
export async function listContacts(): Promise<PhoneContact[] | null> {
  const permission = await getPermissionsAsync();
  if (!permission.granted && !(await outsideApp(requestPermissionsAsync)).granted) return null;
  const all = await Contact.getAllDetails(
    [ContactField.FULL_NAME, ContactField.PHONES, ContactField.THUMBNAIL],
    { sortOrder: ContactsSortOrder.GivenName },
  );
  return all
    .map((c) => ({
      id: c.id,
      name: c.fullName?.trim() ?? '',
      phone: c.phones?.find((p) => p.number)?.number ?? null,
      image: c.thumbnail ?? null,
    }))
    .filter((c) => c.name);
}

/* ---------- Photos ---------- */

export type PickedPhoto = { uri: string; mimeType: string; fileName: string };

/**
 * Photo from the gallery (system photo picker, no permission needed) or the camera.
 * `square` crops for avatars. null when cancelled or camera access is refused.
 */
export const pickPhoto = (
  source: 'library' | 'camera',
  options?: { square?: boolean },
): Promise<PickedPhoto | null> => outsideApp(() => openPicker(source, options));

async function openPicker(
  source: 'library' | 'camera',
  { square = false } = {},
): Promise<PickedPhoto | null> {
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: 'images',
    quality: 0.7,
    allowsEditing: square,
    aspect: square ? [1, 1] : undefined,
  };
  if (source === 'camera') {
    if (!(await ImagePicker.requestCameraPermissionsAsync()).granted) return null;
  }
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? null : result.assets[0];
  if (!asset) return null;
  return {
    uri: asset.uri,
    mimeType: asset.mimeType ?? 'image/jpeg',
    fileName: asset.fileName ?? `photo-${Date.now()}.jpg`,
  };
}

/** Multipart body for the API's upload endpoints (FileInterceptor('file')). */
export function photoForm(photo: PickedPhoto): FormData {
  const form = new FormData();
  // Expo's fetch reads a file through `bytes`; it refuses React Native's { uri, name, type }. Not the
  // File itself: a phone contact's picture has no name or type of its own.
  form.append('file', {
    name: photo.fileName,
    type: photo.mimeType,
    bytes: () => new File(photo.uri).bytes(),
  } as unknown as Blob);
  return form;
}

/* ---------- Files to send ---------- */

/** Write `text` to a file of that name and open the phone's share sheet on it. */
export async function shareText(name: string, text: string, mimeType: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(text);
  await outsideApp(() => shareAsync(file.uri, { mimeType }));
}

/**
 * How much a page drawn in points is enlarged to print at that size. Android prints a CSS pixel as
 * three quarters of a point (measured in a PDF from the phone).
 * shortcut: the iPhone is taken to print one pixel as one point, check on a device before its release.
 */
export const PDF_ZOOM = Platform.OS === 'android' ? 4 / 3 : 1;

/** Print `html` to an A4 PDF of that name and open the share sheet on it. */
export async function sharePdf(name: string, html: string) {
  // The phone's PDF step once never answered (29 Dec, cause not found) and nothing in it gives up.
  // shortcut: a fixed 30 seconds, raise it if an export of thousands of entries needs longer.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, fail) => {
    timer = setTimeout(() => fail(new Error('PDF step did not answer')), 30_000);
  });
  // The iPhone takes its margins here; Android reads them from the page's own @page rule.
  const page = { width: 595, height: 842, margins: { top: 36, right: 40, bottom: 46, left: 40 } };
  const made = await Promise.race([printToFileAsync({ html, ...page }), late]).finally(() =>
    clearTimeout(timer),
  );
  const printed = new File(made.uri);
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  printed.move(file);
  await outsideApp(() => shareAsync(file.uri, { mimeType: 'application/pdf' }));
}
