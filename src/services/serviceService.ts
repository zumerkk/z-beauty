import { apiService, mockApiDelay, createMockResponse, ApiResponse } from './api';

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: 'hair' | 'skin' | 'makeup' | 'nails';
  image: string;
  staffIds: string[];
  rating?: {
    average: number;
    count: number;
  };
  isActive?: boolean;
  bookingCount?: number;
}

export interface ServiceSearchParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minDuration?: number;
  maxDuration?: number;
  minRating?: number;
  sortBy?: 'name' | 'price' | 'duration' | 'rating' | 'popularity';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ServiceSearchResult {
  services: Service[];
  pagination: {
    current: number;
    pages: number;
    total: number;
    limit: number;
  };
  filters: {
    categories: string[];
    priceRange: {
      min: number;
      max: number;
    };
  };
}

export interface ServiceSuggestion {
  id: string;
  name: string;
  category: string;
  price: number;
}

class ServiceService {
  // Search services with advanced filters
  async searchServices(params: ServiceSearchParams = {}): Promise<ApiResponse<ServiceSearchResult>> {
    await mockApiDelay(800);
    
    // Mock data for development
    const mockServices: Service[] = [
      {
        id: '1',
        name: 'Saç Kesimi',
        description: 'Profesyonel saç kesimi ve şekillendirme',
        category: 'hair',
        price: 150,
        duration: 60,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20cutting%20salon%20modern%20beauty&image_size=square',
        staffIds: ['1', '2'],
        rating: { average: 4.8, count: 124 },
        isActive: true,
        bookingCount: 89
      },
      {
        id: '2',
        name: 'Saç Boyama',
        description: 'Kaliteli boyalarla saç boyama',
        category: 'hair',
        price: 300,
        duration: 120,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hair%20coloring%20salon%20professional%20beauty&image_size=square',
        staffIds: ['1', '3'],
        rating: { average: 4.6, count: 98 },
        isActive: true,
        bookingCount: 67
      },
      {
        id: '3',
        name: 'Makyaj',
        description: 'Özel gün makyajı',
        category: 'makeup',
        price: 200,
        duration: 90,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=evening%20makeup%20professional%20beauty%20glamour&image_size=square',
        staffIds: ['3', '4'],
        rating: { average: 4.9, count: 156 },
        isActive: true,
        bookingCount: 134
      },
      {
        id: '4',
        name: 'Cilt Bakımı',
        description: 'Derin temizlik ve nemlendirme',
        category: 'skin',
        price: 250,
        duration: 75,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=facial%20skincare%20treatment%20spa%20beauty&image_size=square',
        staffIds: ['2', '4'],
        rating: { average: 4.7, count: 87 },
        isActive: true,
        bookingCount: 56
      },
      {
        id: '5',
        name: 'Kaş Dizaynı',
        description: 'Profesyonel kaş şekillendirme',
        category: 'makeup',
        price: 100,
        duration: 45,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=eyebrow%20design%20beauty%20salon&image_size=square',
        staffIds: ['3', '4'],
        rating: { average: 4.8, count: 203 },
        isActive: true,
        bookingCount: 178
      },
      {
        id: '6',
        name: 'Kirpik Lifting',
        description: 'Doğal kirpik kaldırma',
        category: 'makeup',
        price: 180,
        duration: 60,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=eyelash%20lifting%20beauty%20salon&image_size=square',
        staffIds: ['3', '4'],
        rating: { average: 4.5, count: 76 },
        isActive: true,
        bookingCount: 45
      },
      {
        id: '7',
        name: 'Manikür',
        description: 'El bakımı ve oje uygulaması',
        category: 'nails',
        price: 120,
        duration: 50,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=manicure%20nail%20care%20beauty%20salon&image_size=square',
        staffIds: ['4'],
        rating: { average: 4.6, count: 112 },
        isActive: true,
        bookingCount: 89
      },
      {
        id: '8',
        name: 'Pedikür',
        description: 'Ayak bakımı ve oje uygulaması',
        category: 'nails',
        price: 140,
        duration: 60,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=pedicure%20foot%20care%20beauty%20salon&image_size=square',
        staffIds: ['4'],
        rating: { average: 4.7, count: 94 },
        isActive: true,
        bookingCount: 72
      }
    ];

    // Apply filters
    let filteredServices = mockServices.filter(service => {
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        if (!service.name.toLowerCase().includes(searchLower) && 
            !service.description.toLowerCase().includes(searchLower) &&
            !service.category.toLowerCase().includes(searchLower)) {
          return false;
        }
      }
      
      if (params.category && service.category !== params.category) {
        return false;
      }
      
      if (params.minPrice && service.price < params.minPrice) {
        return false;
      }
      
      if (params.maxPrice && service.price > params.maxPrice) {
        return false;
      }
      
      if (params.minDuration && service.duration < params.minDuration) {
        return false;
      }
      
      if (params.maxDuration && service.duration > params.maxDuration) {
        return false;
      }
      
      if (params.minRating && service.rating && service.rating.average < params.minRating) {
        return false;
      }
      
      return true;
    });

    // Apply sorting
    if (params.sortBy) {
      filteredServices.sort((a, b) => {
        let aValue: any, bValue: any;
        
        switch (params.sortBy) {
          case 'name':
            aValue = a.name;
            bValue = b.name;
            break;
          case 'price':
            aValue = a.price;
            bValue = b.price;
            break;
          case 'duration':
            aValue = a.duration;
            bValue = b.duration;
            break;
          case 'rating':
            aValue = a.rating?.average || 0;
            bValue = b.rating?.average || 0;
            break;
          case 'popularity':
            aValue = a.bookingCount || 0;
            bValue = b.bookingCount || 0;
            break;
          default:
            aValue = a.name;
            bValue = b.name;
        }
        
        if (typeof aValue === 'string') {
          return params.sortOrder === 'desc' 
            ? bValue.localeCompare(aValue)
            : aValue.localeCompare(bValue);
        } else {
          return params.sortOrder === 'desc' 
            ? bValue - aValue
            : aValue - bValue;
        }
      });
    }

    // Apply pagination
    const page = params.page || 1;
    const limit = params.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedServices = filteredServices.slice(startIndex, endIndex);

    // Get unique categories
    const categories = [...new Set(mockServices.map(s => s.category))];
    
    // Get price range
    const prices = mockServices.map(s => s.price);
    const priceRange = {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };

    const result: ServiceSearchResult = {
      services: paginatedServices,
      pagination: {
        current: page,
        pages: Math.ceil(filteredServices.length / limit),
        total: filteredServices.length,
        limit
      },
      filters: {
        categories,
        priceRange
      }
    };

    return createMockResponse(result);
  }

  // Get service suggestions for autocomplete
  async getServiceSuggestions(query: string): Promise<ApiResponse<ServiceSuggestion[]>> {
    await mockApiDelay(300);
    
    const mockServices = [
      { id: '1', name: 'Saç Kesimi', category: 'hair', price: 150 },
      { id: '2', name: 'Saç Boyama', category: 'hair', price: 300 },
      { id: '3', name: 'Makyaj', category: 'makeup', price: 200 },
      { id: '4', name: 'Cilt Bakımı', category: 'skin', price: 250 },
      { id: '5', name: 'Kaş Dizaynı', category: 'makeup', price: 100 },
      { id: '6', name: 'Kirpik Lifting', category: 'makeup', price: 180 },
      { id: '7', name: 'Manikür', category: 'nails', price: 120 },
      { id: '8', name: 'Pedikür', category: 'nails', price: 140 }
    ];

    const queryLower = query.toLowerCase();
    const suggestions = mockServices
      .filter(service => 
        service.name.toLowerCase().includes(queryLower) ||
        service.category.toLowerCase().includes(queryLower)
      )
      .slice(0, 5)
      .map(service => ({
        id: service.id,
        name: service.name,
        category: service.category,
        price: service.price
      }));

    return createMockResponse(suggestions);
  }

  // Get service by ID
  async getServiceById(id: string): Promise<ApiResponse<Service>> {
    await mockApiDelay(500);
    
    const mockService: Service = {
      id,
      name: 'Saç Kesimi',
      description: 'Profesyonel saç kesimi ve şekillendirme hizmeti',
      category: 'hair',
      price: 150,
      duration: 60,
      image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20cutting%20salon%20modern%20beauty&image_size=square',
      staffIds: ['1', '2'],
      rating: { average: 4.8, count: 124 },
      isActive: true,
      bookingCount: 89
    };

    return createMockResponse(mockService);
  }

  // Get popular services
  async getPopularServices(limit: number = 6): Promise<ApiResponse<Service[]>> {
    await mockApiDelay(600);
    
    const mockServices: Service[] = [
      {
        id: '5',
        name: 'Kaş Dizaynı',
        description: 'Profesyonel kaş şekillendirme',
        category: 'makeup',
        price: 100,
        duration: 45,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=eyebrow%20design%20beauty%20salon&image_size=square',
        staffIds: ['3', '4'],
        rating: { average: 4.8, count: 203 },
        isActive: true,
        bookingCount: 178
      },
      {
        id: '3',
        name: 'Makyaj',
        description: 'Özel gün makyajı',
        category: 'makeup',
        price: 200,
        duration: 90,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=evening%20makeup%20professional%20beauty%20glamour&image_size=square',
        staffIds: ['3', '4'],
        rating: { average: 4.9, count: 156 },
        isActive: true,
        bookingCount: 134
      },
      {
        id: '1',
        name: 'Saç Kesimi',
        description: 'Profesyonel saç kesimi ve şekillendirme',
        category: 'hair',
        price: 150,
        duration: 60,
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20cutting%20salon%20modern%20beauty&image_size=square',
        staffIds: ['1', '2'],
        rating: { average: 4.8, count: 124 },
        isActive: true,
        bookingCount: 89
      }
    ];

    return createMockResponse(mockServices.slice(0, limit));
  }

  // Get service categories
  async getCategories(): Promise<ApiResponse<string[]>> {
    await mockApiDelay(400);
    
    const categories = [
      'hair',
      'skin',
      'makeup',
      'nails'
    ];

    return createMockResponse(categories);
  }

  // Real API methods (commented out for now)
  /*
  async searchServices(params: ServiceSearchParams = {}): Promise<ApiResponse<ServiceSearchResult>> {
    const queryString = new URLSearchParams(params as any).toString();
    return apiService.get<ServiceSearchResult>(`/services?${queryString}`);
  }

  async getServiceSuggestions(query: string): Promise<ApiResponse<ServiceSuggestion[]>> {
    return apiService.get<ServiceSuggestion[]>(`/services/suggestions?q=${encodeURIComponent(query)}`);
  }

  async getServiceById(id: string): Promise<ApiResponse<Service>> {
    return apiService.get<Service>(`/services/${id}`);
  }

  async getPopularServices(limit: number = 6): Promise<ApiResponse<Service[]>> {
    return apiService.get<Service[]>(`/services/popular?limit=${limit}`);
  }

  async getCategories(): Promise<ApiResponse<string[]>> {
    return apiService.get<string[]>('/services/categories');
  }
  */
}

export const serviceService = new ServiceService();