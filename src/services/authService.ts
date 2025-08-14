import { apiService, mockApiDelay, createMockResponse, ApiResponse } from './api';
import { CustomerInfo } from '@/store/customerStore';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  user: CustomerInfo;
  token: string;
}

class AuthService {
  // Mock login - replace with real API call
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    await mockApiDelay(1500);
    
    // Mock validation
    if (credentials.email === 'test@example.com' && credentials.password === '123456') {
      const mockUser: CustomerInfo = {
        name: 'Test Kullanıcı',
        email: credentials.email,
        phone: '+90 555 123 4567'
      };
      
      const authData: AuthResponse = {
        user: mockUser,
        token: 'mock-jwt-token-' + Date.now()
      };
      
      // Store token in localStorage
      localStorage.setItem('auth_token', authData.token);
      localStorage.setItem('user_info', JSON.stringify(mockUser));
      
      return createMockResponse(authData);
    }
    
    return createMockResponse(null as any, false);
  }

  // Mock register - replace with real API call
  async register(userData: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    await mockApiDelay(2000);
    
    const mockUser: CustomerInfo = {
      name: userData.name,
      email: userData.email,
      phone: userData.phone
    };
    
    const authData: AuthResponse = {
      user: mockUser,
      token: 'mock-jwt-token-' + Date.now()
    };
    
    // Store token in localStorage
    localStorage.setItem('auth_token', authData.token);
    localStorage.setItem('user_info', JSON.stringify(mockUser));
    
    return createMockResponse(authData);
  }

  // Logout
  async logout(): Promise<void> {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_info');
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  // Get stored user info
  getStoredUser(): CustomerInfo | null {
    const userInfo = localStorage.getItem('user_info');
    return userInfo ? JSON.parse(userInfo) : null;
  }

  // Get stored token
  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  // Real API methods (commented out for now)
  /*
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return apiService.post<AuthResponse>('/auth/login', credentials);
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    return apiService.post<AuthResponse>('/auth/register', userData);
  }

  async refreshToken(): Promise<ApiResponse<{ token: string }>> {
    return apiService.post<{ token: string }>('/auth/refresh');
  }

  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    return apiService.post<{ message: string }>('/auth/forgot-password', { email });
  }
  */
}

export const authService = new AuthService();