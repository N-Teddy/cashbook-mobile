// Source dictionary: every other language must have the same keys (enforced by the Dictionary type).
export const en = {
  common: {
    cancel: 'Cancel',
    continue: 'Continue',
    save: 'Save',
    back: 'Back',
    retry: 'Try again',
    close: 'Close',
    done: 'Done',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    search: 'Search',
    delete: 'Delete',
    useBiometrics: 'Use fingerprint or face',
  },
  errors: {
    network: 'No connection. Check your internet and try again.',
    unknown: 'Something went wrong. Try again.',
    field: 'Check this field.',
  },
  device: {
    biometricPrompt: 'Unlock your profile',
  },
  settings: {
    language: 'Language',
    languageSystem: 'Phone language',
    appearance: 'Appearance',
    appearanceSystem: 'Phone setting',
    appearanceLight: 'Light',
    appearanceDark: 'Dark',
  },
  languages: {
    en: 'English',
    fr: 'Français',
  },
};

type Widen<T> = { [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Dictionary = Widen<typeof en>;
