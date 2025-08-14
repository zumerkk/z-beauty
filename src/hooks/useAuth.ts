import { useEffect } from 'react';
import { useCustomerStore } from '@/store/customerStore';
import { authService, LoginRequest, RegisterRequest } from '@/services/authService';
import { useFormSubmit } from './useAsync';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export function useAuth() {
  const { customerInfo, setCustomerInfo, clearCustomerInfo } = useCustomerStore();
  const navigate = useNavigate();

  // Initialize auth state from localStorage
  useEffect(() => {
    const storedUser = authService.getStoredUser();
    if (storedUser && authService.isAuthenticated()) {
      setCustomerInfo(storedUser);
    }
  }, [setCustomerInfo]);

  // Login form submission
  const {
    submit: login,
    loading: loginLoading,
    error: loginError
  } = useFormSubmit(
    async (credentials: LoginRequest) => {
      const response = await authService.login(credentials);
      
      if (!response.success) {
        throw new Error(response.error || 'Giriş başarısız');
      }
      
      return response.data!;
    },
    {
      showSuccessToast: true,
      successMessage: 'Başarıyla giriş yaptınız!',
      onSuccess: (authData) => {
        setCustomerInfo(authData.user);
        navigate('/');
      }
    }
  );

  // Register form submission
  const {
    submit: register,
    loading: registerLoading,
    error: registerError
  } = useFormSubmit(
    async (userData: RegisterRequest) => {
      const response = await authService.register(userData);
      
      if (!response.success) {
        throw new Error(response.error || 'Kayıt başarısız');
      }
      
      return response.data!;
    },
    {
      showSuccessToast: true,
      successMessage: 'Hesabınız başarıyla oluşturuldu!',
      onSuccess: (authData) => {
        setCustomerInfo(authData.user);
        navigate('/');
      }
    }
  );

  // Logout function
  const logout = async () => {
    try {
      await authService.logout();
      clearCustomerInfo();
      toast.success('Başarıyla çıkış yaptınız');
      navigate('/');
    } catch (error) {
      toast.error('Çıkış yapılırken bir hata oluştu');
    }
  };

  return {
    // Auth state
    user: customerInfo,
    isAuthenticated: !!customerInfo,
    isLoading: loginLoading || registerLoading,
    
    // Auth actions
    login,
    register,
    logout,
    
    // Loading states
    loginLoading,
    registerLoading,
    
    // Error states
    loginError,
    registerError
  };
}

// Hook for protected routes
export function useRequireAuth() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Bu sayfaya erişmek için giriş yapmalısınız');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  return { isAuthenticated, user };
}

// Hook for guest-only routes (login, register)
export function useGuestOnly() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  return { isAuthenticated };
}