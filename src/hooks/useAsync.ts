import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export interface UseAsyncOptions {
  immediate?: boolean;
  showErrorToast?: boolean;
  showSuccessToast?: boolean;
  successMessage?: string;
}

export function useAsync<T>(
  asyncFunction: () => Promise<T>,
  dependencies: any[] = [],
  options: UseAsyncOptions = {}
) {
  const {
    immediate = true,
    showErrorToast = true,
    showSuccessToast = false,
    successMessage = 'İşlem başarıyla tamamlandı'
  } = options;

  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: false,
    error: null
  });

  const execute = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await asyncFunction();
      setState({ data: result, loading: false, error: null });
      
      if (showSuccessToast) {
        toast.success(successMessage);
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Bir hata oluştu';
      setState({ data: null, loading: false, error: errorMessage });
      
      if (showErrorToast) {
        toast.error(errorMessage);
      }
      
      throw error;
    }
  }, [asyncFunction, showErrorToast, showSuccessToast, successMessage]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, dependencies);

  return {
    ...state,
    execute,
    reset: () => setState({ data: null, loading: false, error: null })
  };
}

// Specialized hook for API calls
export function useApiCall<T>(
  apiCall: () => Promise<{ success: boolean; data?: T; error?: string }>,
  dependencies: any[] = [],
  options: UseAsyncOptions = {}
) {
  const wrappedApiCall = useCallback(async () => {
    const response = await apiCall();
    
    if (!response.success) {
      throw new Error(response.error || 'API çağrısı başarısız');
    }
    
    return response.data as T;
  }, [apiCall]);

  return useAsync(wrappedApiCall, dependencies, options);
}

// Hook for form submissions
export function useFormSubmit<T, P>(
  submitFunction: (data: P) => Promise<T>,
  options: UseAsyncOptions & {
    onSuccess?: (data: T) => void;
    onError?: (error: string) => void;
  } = {}
) {
  const { onSuccess, onError, ...asyncOptions } = options;
  
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: false,
    error: null
  });

  const submit = useCallback(async (formData: P) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const result = await submitFunction(formData);
      setState({ data: result, loading: false, error: null });
      
      if (asyncOptions.showSuccessToast) {
        toast.success(asyncOptions.successMessage || 'İşlem başarıyla tamamlandı');
      }
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Bir hata oluştu';
      setState({ data: null, loading: false, error: errorMessage });
      
      if (asyncOptions.showErrorToast) {
        toast.error(errorMessage);
      }
      
      if (onError) {
        onError(errorMessage);
      }
      
      throw error;
    }
  }, [submitFunction, asyncOptions, onSuccess, onError]);

  return {
    ...state,
    submit,
    reset: () => setState({ data: null, loading: false, error: null })
  };
}