import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '../../services/authService';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: 'customer',
  isEmailVerified: true
};

const mockToken = 'mock-jwt-token';

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            user: mockUser,
            token: mockToken
          }
        })
      });

      const result = await authService.login(loginData);

      expect(result.success).toBe(true);
      expect(result.data?.user).toEqual(mockUser);
      expect(result.data?.token).toBe(mockToken);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/login',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(loginData)
        })
      );
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('token', mockToken);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
    });

    it('should handle login failure', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'Invalid credentials'
        })
      });

      const result = await authService.login(loginData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid credentials');
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });

    it('should handle network errors', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123'
      };

      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.login(loginData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Network error');
    });
  });

  describe('register', () => {
    it('should register successfully with valid data', async () => {
      const registerData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        phone: '5551234567'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            user: mockUser,
            token: mockToken
          }
        })
      });

      const result = await authService.register(registerData);

      expect(result.success).toBe(true);
      expect(result.data?.user).toEqual(mockUser);
      expect(result.data?.token).toBe(mockToken);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/register',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(registerData)
        })
      );
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('token', mockToken);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('user', JSON.stringify(mockUser));
    });

    it('should handle registration failure', async () => {
      const registerData = {
        name: 'Test User',
        email: 'existing@example.com',
        password: 'password123',
        phone: '5551234567'
      };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'Email already exists'
        })
      });

      const result = await authService.register(registerData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email already exists');
      expect(mockLocalStorage.setItem).not.toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Logged out successfully'
        })
      });

      const result = await authService.logout();

      expect(result.success).toBe(true);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/logout',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${mockToken}`
          }
        })
      );
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('token');
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('user');
    });

    it('should clear local storage even if logout request fails', async () => {
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      const result = await authService.logout();

      expect(result.success).toBe(false);
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('token');
      expect(mockLocalStorage.removeItem).toHaveBeenCalledWith('user');
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user with valid token', async () => {
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            user: mockUser
          }
        })
      });

      const result = await authService.getCurrentUser();

      expect(result.success).toBe(true);
      expect(result.data?.user).toEqual(mockUser);
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/me',
        expect.objectContaining({
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${mockToken}`
          }
        })
      );
    });

    it('should return error when no token', async () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = await authService.getCurrentUser();

      expect(result.success).toBe(false);
      expect(result.error).toBe('No token found');
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should handle invalid token', async () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-token');

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'Invalid token'
        })
      });

      const result = await authService.getCurrentUser();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid token');
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const newToken = 'new-jwt-token';
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            token: newToken,
            user: mockUser
          }
        })
      });

      const result = await authService.refreshToken();

      expect(result.success).toBe(true);
      expect(result.data?.token).toBe(newToken);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('token', newToken);
    });

    it('should handle refresh token failure', async () => {
      mockLocalStorage.getItem.mockReturnValue('expired-token');

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'Token expired'
        })
      });

      const result = await authService.refreshToken();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Token expired');
    });
  });

  describe('forgotPassword', () => {
    it('should send forgot password email successfully', async () => {
      const email = 'test@example.com';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Reset email sent'
        })
      });

      const result = await authService.forgotPassword(email);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Reset email sent');
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/forgot-password',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email })
        })
      );
    });

    it('should handle forgot password failure', async () => {
      const email = 'nonexistent@example.com';

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'User not found'
        })
      });

      const result = await authService.forgotPassword(email);

      expect(result.success).toBe(false);
      expect(result.error).toBe('User not found');
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      const token = 'reset-token';
      const newPassword = 'newpassword123';

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          message: 'Password reset successfully'
        })
      });

      const result = await authService.resetPassword(token, newPassword);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Password reset successfully');
      expect(mockFetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/auth/reset-password',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ token, newPassword })
        })
      );
    });

    it('should handle reset password failure', async () => {
      const token = 'invalid-token';
      const newPassword = 'newpassword123';

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          success: false,
          error: 'Invalid or expired token'
        })
      });

      const result = await authService.resetPassword(token, newPassword);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid or expired token');
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when token exists', () => {
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      const result = authService.isAuthenticated();

      expect(result).toBe(true);
    });

    it('should return false when no token', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = authService.isAuthenticated();

      expect(result).toBe(false);
    });
  });

  describe('getStoredUser', () => {
    it('should return stored user when exists', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockUser));

      const result = authService.getStoredUser();

      expect(result).toEqual(mockUser);
    });

    it('should return null when no stored user', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = authService.getStoredUser();

      expect(result).toBeNull();
    });

    it('should return null when stored user is invalid JSON', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-json');

      const result = authService.getStoredUser();

      expect(result).toBeNull();
    });
  });

  describe('getToken', () => {
    it('should return stored token', () => {
      mockLocalStorage.getItem.mockReturnValue(mockToken);

      const result = authService.getToken();

      expect(result).toBe(mockToken);
    });

    it('should return null when no token', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const result = authService.getToken();

      expect(result).toBeNull();
    });
  });
});