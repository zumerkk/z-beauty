import { apiService } from './api';

export interface Favorite {
  _id: string;
  user: string;
  service: {
    _id: string;
    name: string;
    description: string;
    price: number;
    duration: number;
    category: string;
    images: string[];
    rating: number;
  };
  addedAt: string;
  notes?: string;
  priority: number;
  tags: string[];
  reminderEnabled: boolean;
  reminderFrequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export interface FavoriteStats {
  totalFavorites: number;
  averagePriority: number;
  categoriesCount: number;
  totalValue: number;
  averagePrice: number;
  oldestFavorite: string | null;
  newestFavorite: string | null;
}

export interface PopularService {
  _id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  category: string;
  images: string[];
  rating: number;
  favoriteCount: number;
}

class FavoriteService {
  // Get user's favorite services
  async getFavorites(params?: {
    limit?: number;
    category?: string;
    sort?: 'newest' | 'oldest' | 'priority' | 'name';
  }) {
    const queryString = params ? '?' + new URLSearchParams(params as any).toString() : '';
    const response = await apiService.get(`/favorites${queryString}`);
    return response.data;
  }

  // Add service to favorites
  async addToFavorites(data: {
    serviceId: string;
    notes?: string;
    priority?: number;
    tags?: string[];
    reminderEnabled?: boolean;
    reminderFrequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  }) {
    const response = await apiService.post('/favorites', data);
    return response.data;
  }

  // Remove service from favorites
  async removeFromFavorites(serviceId: string) {
    const response = await apiService.delete(`/favorites/${serviceId}`);
    return response.data;
  }

  // Update favorite
  async updateFavorite(serviceId: string, data: {
    notes?: string;
    priority?: number;
    tags?: string[];
    reminderEnabled?: boolean;
    reminderFrequency?: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  }) {
    const response = await apiService.put(`/favorites/${serviceId}`, data);
    return response.data;
  }

  // Check if service is in favorites
  async checkIsFavorite(serviceId: string) {
    const response = await apiService.get(`/favorites/check/${serviceId}`);
    return response.data;
  }

  // Get popular favorite services
  async getPopularServices(limit?: number) {
    const queryString = limit ? `?limit=${limit}` : '';
    const response = await apiService.get(`/favorites/popular${queryString}`);
    return response.data;
  }

  // Get favorite statistics
  async getFavoriteStats() {
    const response = await apiService.get('/favorites/stats');
    return response.data;
  }

  // Add tag to favorite
  async addTag(serviceId: string, tag: string) {
    const response = await apiService.post(`/favorites/${serviceId}/tags`, { tag });
    return response.data;
  }

  // Remove tag from favorite
  async removeTag(serviceId: string, tag: string) {
    const response = await apiService.delete(`/favorites/${serviceId}/tags/${tag}`);
    return response.data;
  }
}

export default new FavoriteService();