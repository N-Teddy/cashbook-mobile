import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  type AlertButton,
  type AlertOptions,
  AppAlertModal,
} from '@/components/ui/app-alert-modal';

interface AlertContextValue {
  showAlert: (
    optionsOrTitle: AlertOptions | string,
    message?: string,
    buttons?: AlertButton[],
    options?: Partial<AlertOptions>,
  ) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextValue | null>(null);

let globalShowAlert:
  | ((
      optionsOrTitle: AlertOptions | string,
      message?: string,
      buttons?: AlertButton[],
      options?: Partial<AlertOptions>,
    ) => void)
  | null = null;

interface AlertState extends AlertOptions {
  visible: boolean;
}

const INITIAL_STATE: AlertState = {
  visible: false,
  title: '',
  message: '',
  type: 'info',
  buttons: [{ text: 'OK', style: 'default' }],
  dismissable: true,
};

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alertState, setAlertState] = useState<AlertState>(INITIAL_STATE);

  const hideAlert = useCallback(() => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    (
      optionsOrTitle: AlertOptions | string,
      message?: string,
      buttons?: AlertButton[],
      extraOptions?: Partial<AlertOptions>,
    ) => {
      if (typeof optionsOrTitle === 'string') {
        setAlertState({
          visible: true,
          title: optionsOrTitle,
          message: message || '',
          buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'OK', style: 'default' }],
          type: extraOptions?.type || 'info',
          image: extraOptions?.image,
          dismissable: extraOptions?.dismissable ?? true,
        });
      } else {
        setAlertState({
          visible: true,
          title: optionsOrTitle.title,
          message: optionsOrTitle.message || '',
          type: optionsOrTitle.type || 'info',
          image: optionsOrTitle.image,
          buttons:
            optionsOrTitle.buttons && optionsOrTitle.buttons.length > 0
              ? optionsOrTitle.buttons
              : [{ text: 'OK', style: 'default' }],
          dismissable: optionsOrTitle.dismissable ?? true,
        });
      }
    },
    [],
  );

  useEffect(() => {
    globalShowAlert = showAlert;
    return () => {
      globalShowAlert = null;
    };
  }, [showAlert]);

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}
      <AppAlertModal
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        image={alertState.image}
        buttons={alertState.buttons}
        dismissable={alertState.dismissable}
        onClose={hideAlert}
      />
    </AlertContext.Provider>
  );
}

export function useAppAlert(): AlertContextValue {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAppAlert must be used within an AlertProvider');
  }
  return context;
}

/**
 * Imperative helper that can be called anywhere in the app (inside or outside React components).
 * Drop-in replacement for React Native's stock `Alert.alert`.
 */
export function appAlert(
  optionsOrTitle: AlertOptions | string,
  message?: string,
  buttons?: AlertButton[],
  extraOptions?: Partial<AlertOptions>,
): void {
  if (globalShowAlert) {
    globalShowAlert(optionsOrTitle, message, buttons, extraOptions);
  } else {
    // Fallback if provider is not yet mounted
    const title = typeof optionsOrTitle === 'string' ? optionsOrTitle : optionsOrTitle.title;
    const msg = typeof optionsOrTitle === 'string' ? message : optionsOrTitle.message;
    Alert.alert(title, msg, buttons as Parameters<typeof Alert.alert>[2]);
  }
}
