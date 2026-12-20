// src/hooks/useSettings.ts
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Settings } from '@/types';
import { storage } from '@/lib/storage';
import { DEFAULT_SETTINGS } from '@/lib/constants';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSettings(storage.getSettings());
    setLoaded(true);
  }, []);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings((prev) => {
      const newSettings = { ...prev, ...updates };
      storage.saveSettings(newSettings);
      return newSettings;
    });
  }, []);

  const updateApiKey = useCallback(
    (provider: keyof Settings['apiKeys'], key: string) => {
      setSettings((prev) => {
        const newSettings = {
          ...prev,
          apiKeys: { ...prev.apiKeys, [provider]: key },
        };
        storage.saveSettings(newSettings);
        return newSettings;
      });
    },
    []
  );

  return { settings, updateSettings, updateApiKey, loaded };
}