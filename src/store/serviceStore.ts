import { create } from 'zustand';

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number; // dakika
  price: number;
  category: 'hair' | 'skin' | 'makeup' | 'nails';
  image: string;
  staffIds: string[];
}

export interface ServiceCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface ServiceStore {
  services: Service[];
  categories: ServiceCategory[];
  selectedServices: Service[];
  addService: (service: Service) => void;
  removeService: (serviceId: string) => void;
  deleteService: (serviceId: string) => void;
  updateService: (serviceId: string, updates: Partial<Service>) => void;
  selectService: (service: Service) => void;
  deselectService: (serviceId: string) => void;
  clearSelectedServices: () => void;
  getTotalPrice: () => number;
  getTotalDuration: () => number;
  getServicesByCategory: (category: string) => Service[];
}

const mockCategories: ServiceCategory[] = [
  {
    id: '1',
    name: 'Saç Bakımı',
    icon: '✂️',
    description: 'Kesim, boyama, şekillendirme'
  },
  {
    id: '2',
    name: 'Cilt Bakımı',
    icon: '✨',
    description: 'Temizlik, maske, peeling'
  },
  {
    id: '3',
    name: 'Makyaj',
    icon: '💄',
    description: 'Günlük, gece, özel gün makyajı'
  },
  {
    id: '4',
    name: 'Nail Art',
    icon: '💅',
    description: 'Manikür, pedikür, nail art'
  }
];

const mockServices: Service[] = [
  {
    id: '1',
    name: 'Saç Kesimi',
    description: 'Profesyonel saç kesimi ve şekillendirme',
    duration: 45,
    price: 150,
    category: 'hair',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20cutting%20salon%20modern%20beauty&image_size=square',
    staffIds: ['1', '2']
  },
  {
    id: '2',
    name: 'Saç Boyama',
    description: 'Kaliteli boyalarla saç boyama',
    duration: 120,
    price: 300,
    category: 'hair',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hair%20coloring%20salon%20professional%20beauty&image_size=square',
    staffIds: ['1', '3']
  },
  {
    id: '3',
    name: 'Cilt Temizliği',
    description: 'Derin cilt temizliği ve bakımı',
    duration: 60,
    price: 200,
    category: 'skin',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=facial%20skincare%20treatment%20spa%20beauty&image_size=square',
    staffIds: ['2', '4']
  },
  {
    id: '4',
    name: 'Gece Makyajı',
    description: 'Özel günler için profesyonel makyaj',
    duration: 90,
    price: 250,
    category: 'makeup',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=evening%20makeup%20professional%20beauty%20glamour&image_size=square',
    staffIds: ['3', '4']
  },
  {
    id: '5',
    name: 'Manikür',
    description: 'El bakımı ve oje uygulaması',
    duration: 30,
    price: 100,
    category: 'nails',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=manicure%20nail%20care%20beauty%20salon&image_size=square',
    staffIds: ['4']
  }
];

export const useServiceStore = create<ServiceStore>((set, get) => ({
  services: mockServices,
  categories: mockCategories,
  selectedServices: [],
  
  addService: (service) => set((state) => ({
    services: [...state.services, service]
  })),
  
  removeService: (serviceId) => set((state) => ({
    services: state.services.filter(s => s.id !== serviceId)
  })),
  
  deleteService: (serviceId) => set((state) => ({
    services: state.services.filter(s => s.id !== serviceId)
  })),
  
  updateService: (serviceId, updates) => set((state) => ({
    services: state.services.map(s => 
      s.id === serviceId ? { ...s, ...updates } : s
    )
  })),
  
  selectService: (service) => set((state) => {
    const isAlreadySelected = state.selectedServices.some(s => s.id === service.id);
    if (isAlreadySelected) return state;
    return {
      selectedServices: [...state.selectedServices, service]
    };
  }),
  
  deselectService: (serviceId) => set((state) => ({
    selectedServices: state.selectedServices.filter(s => s.id !== serviceId)
  })),
  
  clearSelectedServices: () => set({ selectedServices: [] }),
  
  getTotalPrice: () => {
    const { selectedServices } = get();
    return selectedServices.reduce((total, service) => total + service.price, 0);
  },
  
  getTotalDuration: () => {
    const { selectedServices } = get();
    return selectedServices.reduce((total, service) => total + service.duration, 0);
  },
  
  getServicesByCategory: (category) => {
    const { services } = get();
    return services.filter(service => service.category === category);
  }
}));