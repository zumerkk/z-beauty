import { apiService, mockApiDelay, createMockResponse, ApiResponse } from './api';
import { Appointment } from '@/store/appointmentStore';
import { Service } from '@/store/serviceStore';
import { Staff } from '@/store/staffStore';
import { CustomerInfo } from '@/store/customerStore';

export interface CreateAppointmentRequest {
  services: Service[];
  staffId: string;
  date: string;
  time: string;
  customer: CustomerInfo;
  paymentMethod?: string;
}

export interface AppointmentFilters {
  status?: string;
  date?: string;
  staffId?: string;
  customerId?: string;
}

class AppointmentService {
  // Mock create appointment
  async createAppointment(appointmentData: CreateAppointmentRequest): Promise<ApiResponse<Appointment>> {
    await mockApiDelay(2000);
    
    const totalPrice = appointmentData.services.reduce((sum, service) => sum + service.price, 0);
    
    const newAppointment: Appointment = {
      id: 'apt_' + Date.now(),
      services: appointmentData.services,
      staff: {
        id: '1',
        name: 'Ayşe Yılmaz',
        email: 'ayse@zbeauty.com',
        phone: '+90 555 123 4567',
        
        title: 'Kıdemli Uzman',
        specialties: ['Saç Kesimi', 'Saç Boyama'],
        rating: 4.8,
        experience: '5 yıl',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20beauty%20salon%20staff&image_size=square',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20beauty%20salon%20staff&image_size=square',
        available: true,
        workingHours: '09:00-18:00',
        serviceIds: []
      },
      date: appointmentData.date,
      time: appointmentData.time,
      customer: appointmentData.customer,
      totalPrice,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: appointmentData.paymentMethod || 'credit_card',
      createdAt: new Date().toISOString()
    };
    
    return createMockResponse(newAppointment);
  }

  // Mock get appointments
  async getAppointments(filters?: AppointmentFilters): Promise<ApiResponse<Appointment[]>> {
    await mockApiDelay(1000);
    
    // Mock appointments data
    const mockAppointments: Appointment[] = [
      {
        id: 'apt_001',
        services: [
          {
            id: '1',
            name: 'Saç Kesimi',
            description: 'Profesyonel saç kesimi',
            price: 150,
            duration: 60,
            category: 'hair',
            image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hair%20cutting%20salon&image_size=square',
            staffIds: ['1']
          }
        ],
        staff: {
          id: '2',
          name: 'Mehmet Demir',
          email: 'mehmet@zbeauty.com',
          phone: '+90 555 234 5678',
 
          title: 'Uzman',
          specialties: ['Saç Kesimi', 'Saç Boyama'],
          rating: 4.9,
          experience: '8 yıl',
          image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20stylist&image_size=square',
          avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20stylist&image_size=square',
          available: true,
          workingHours: '09:00-18:00',
          serviceIds: []
        },
        date: '2024-01-15',
        time: '14:00',
        customer: {
          name: 'Elif Kaya',
          email: 'elif@example.com',
          phone: '+90 555 123 4567'
        },
        totalPrice: 150,
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentMethod: 'credit_card',
        createdAt: '2024-01-10T10:00:00Z'
      }
    ];
    
    return createMockResponse(mockAppointments);
  }

  // Mock get appointment by ID
  async getAppointmentById(id: string): Promise<ApiResponse<Appointment>> {
    await mockApiDelay(500);
    
    const mockAppointment: Appointment = {
      id,
      services: [
        {
          id: '1',
          name: 'Saç Kesimi',
          description: 'Profesyonel saç kesimi',
          price: 150,
          duration: 60,
          category: 'hair',
          image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=hair%20cutting%20salon&image_size=square',
          staffIds: ['1']
        }
      ],
      staff: {
        id: '1',
        name: 'Ayşe Yılmaz',
        email: 'ayse@zbeauty.com',
        phone: '+90 555 123 4567',

        title: 'Kıdemli Uzman',
        specialties: ['Saç Kesimi'],
        rating: 4.9,
        experience: '8 yıl',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20stylist&image_size=square',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20hair%20stylist&image_size=square',
        available: true,
        workingHours: '09:00-18:00',
        serviceIds: []
      },
      date: '2024-01-15',
      time: '14:00',
      customer: {
        name: 'Test User',
        email: 'test@example.com',
        phone: '+90 555 123 4567'
      },
      totalPrice: 150,
      status: 'confirmed',
      paymentStatus: 'paid',
      createdAt: new Date().toISOString()
    };
    
    return createMockResponse(mockAppointment);
  }

  // Mock update appointment
  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    await mockApiDelay(1000);
    
    const updatedAppointment: Appointment = {
      id,
      services: [],
      staff: {
        id: '1',
        name: 'Ayşe Yılmaz',
        email: 'ayse@zbeauty.com',
        phone: '+90 555 123 4567',

        title: 'Kıdemli Uzman',
        specialties: ['Saç Kesimi', 'Saç Boyama'],
        rating: 4.8,
        experience: '5 yıl',
        image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20beauty%20salon%20staff&image_size=square',
        avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20beauty%20salon%20staff&image_size=square',
        available: true,
        workingHours: '09:00-18:00',
        serviceIds: []
      },
      date: '2024-01-15',
      time: '14:00',
      customer: {
        name: 'Test',
        email: 'test@example.com',
        phone: '+90 555 123 4567'
      },
      totalPrice: 150,
      status: 'confirmed',
      ...updates
    };
    
    return createMockResponse(updatedAppointment);
  }

  // Mock cancel appointment
  async cancelAppointment(id: string): Promise<ApiResponse<{ message: string }>> {
    await mockApiDelay(1000);
    return createMockResponse({ message: 'Randevu başarıyla iptal edildi' });
  }

  // Real API methods (commented out for now)
  /*
  async createAppointment(appointmentData: CreateAppointmentRequest): Promise<ApiResponse<Appointment>> {
    return apiService.post<Appointment>('/appointments', appointmentData);
  }

  async getAppointments(filters?: AppointmentFilters): Promise<ApiResponse<Appointment[]>> {
    const queryParams = new URLSearchParams(filters as any).toString();
    return apiService.get<Appointment[]>(`/appointments?${queryParams}`);
  }

  async getAppointmentById(id: string): Promise<ApiResponse<Appointment>> {
    return apiService.get<Appointment>(`/appointments/${id}`);
  }

  async updateAppointment(id: string, updates: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return apiService.put<Appointment>(`/appointments/${id}`, updates);
  }

  async cancelAppointment(id: string): Promise<ApiResponse<{ message: string }>> {
    return apiService.delete<{ message: string }>(`/appointments/${id}`);
  }
  */
}

export const appointmentService = new AppointmentService();