import { useState, useCallback, useEffect } from 'react';
import { footballApi } from '@/services/api';

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState<string>('');
  const [hasKey, setHasKey] = useState<boolean>(false);

  useEffect(() => {
    const key = footballApi.getApiKey();
    setApiKeyState(key);
    setHasKey(!!key);
  }, []);

  const setApiKey = useCallback((key: string) => {
    footballApi.setApiKey(key);
    setApiKeyState(key);
    setHasKey(!!key);
  }, []);

  const clearApiKey = useCallback(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('api-football-key');
    }
    setApiKeyState('');
    setHasKey(false);
  }, []);

  return { apiKey, hasKey, setApiKey, clearApiKey };
}

export function useApiCall<T>() {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const execute = useCallback(async (apiCall: () => Promise<T>) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await apiCall();
      setState({ data, loading: false, error: null });
      return data;
    } catch (err: any) {
      const errorMessage = err.message || 'An error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      throw err;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: null, loading: false, error: null });
  }, []);

  return { ...state, execute, reset };
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
