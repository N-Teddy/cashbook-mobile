import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ServerUrlModal } from '@/components/modals/server-url-modal';
import {
  clearStoredApiUrl,
  getActiveApiUrl,
  getStoredApiUrl,
  initApiUrl,
  setStoredApiUrl,
} from '@/config/api-url.service';
import { logger } from '@/utils/logger';

interface ApiConfigContextValue {
  apiUrl: string;
  isCustomUrl: boolean;
  openConfigModal: () => void;
  closeConfigModal: () => void;
  saveApiUrl: (url: string) => Promise<void>;
  resetToDefault: () => Promise<void>;
}

const ApiConfigContext = createContext<ApiConfigContextValue>({
  apiUrl: getActiveApiUrl(),
  isCustomUrl: false,
  openConfigModal: () => {},
  closeConfigModal: () => {},
  saveApiUrl: async () => {},
  resetToDefault: async () => {},
});

export function useApiConfig(): ApiConfigContextValue {
  return useContext(ApiConfigContext);
}

export function ApiConfigProvider({ children }: { children: React.ReactNode }) {
  const [apiUrl, setApiUrl] = useState<string>(getActiveApiUrl());
  const [isCustomUrl, setIsCustomUrl] = useState<boolean>(false);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [isFirstRun, setIsFirstRun] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { url, isCustom } = await initApiUrl();
        if (!isMounted) return;
        setApiUrl(url);
        setIsCustomUrl(isCustom);

        // If no custom URL is configured yet, prompt the user on startup
        if (!isCustom) {
          setIsFirstRun(true);
          setModalVisible(true);
        }
      } catch (err) {
        logger.error('Failed to initialize API URL config', err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const openConfigModal = useCallback(() => {
    setIsFirstRun(false);
    setModalVisible(true);
  }, []);

  const closeConfigModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const saveApiUrl = useCallback(async (newUrl: string) => {
    try {
      const saved = await setStoredApiUrl(newUrl);
      setApiUrl(saved);
      setIsCustomUrl(true);
      setModalVisible(false);
    } catch (err) {
      logger.error('Failed to save API URL', err);
    }
  }, []);

  const resetToDefault = useCallback(async () => {
    try {
      await clearStoredApiUrl();
      setApiUrl(getActiveApiUrl());
      setIsCustomUrl(false);
      setModalVisible(false);
    } catch (err) {
      logger.error('Failed to reset API URL', err);
    }
  }, []);

  return (
    <ApiConfigContext.Provider
      value={{
        apiUrl,
        isCustomUrl,
        openConfigModal,
        closeConfigModal,
        saveApiUrl,
        resetToDefault,
      }}
    >
      {children}
      <ServerUrlModal
        visible={modalVisible}
        currentUrl={apiUrl}
        isFirstRun={isFirstRun}
        onSave={saveApiUrl}
        onClose={isFirstRun ? () => setModalVisible(false) : closeConfigModal}
      />
    </ApiConfigContext.Provider>
  );
}
