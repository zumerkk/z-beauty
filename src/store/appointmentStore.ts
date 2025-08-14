import { create } from 'zustand';
import { Service } from './serviceStore';
import { Staff } from './staffStore';
import { CustomerInfo } from './customerStore';

export interface Appointment {
  id: string;
  services: Service[];
  staff: Staff;
  date: string;
  time: string;
  customer: CustomerInfo;
  totalPrice: number;
  status: 'confirmed' | 'cancelled' | 'completed' | 'pending';
  paymentStatus?: 'paid' | 'pending';
  paymentMethod?: string;
  createdAt?: string;
}

interface AppointmentStore {
  appointments: Appointment[];
  addAppointment: (appointment: Appointment) => void;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  cancelAppointment: (id: string) => void;
  deleteAppointment: (id: string) => void;
  getAppointmentById: (id: string) => Appointment | undefined;
  getUpcomingAppointments: () => Appointment[];
  getPastAppointments: () => Appointment[];
}

export const useAppointmentStore = create<AppointmentStore>((set, get) => ({
  appointments: [],
  
  addAppointment: (appointment) => {
    set((state) => ({
      appointments: [...state.appointments, appointment]
    }));
  },
  
  updateAppointment: (id, updates) => {
    set((state) => ({
      appointments: state.appointments.map(appointment => 
        appointment.id === id ? { ...appointment, ...updates } : appointment
      )
    }));
  },
  
  updateAppointmentStatus: (id, status) => {
    set((state) => ({
      appointments: state.appointments.map(appointment => 
        appointment.id === id ? { ...appointment, status } : appointment
      )
    }));
  },
  
  cancelAppointment: (id) => {
    set((state) => ({
      appointments: state.appointments.map(appointment => 
        appointment.id === id ? { ...appointment, status: 'cancelled' as const } : appointment
      )
    }));
  },
  
  deleteAppointment: (id) => {
    set((state) => ({
      appointments: state.appointments.filter(appointment => appointment.id !== id)
    }));
  },
  
  getAppointmentById: (id) => {
    return get().appointments.find(appointment => appointment.id === id);
  },
  
  getUpcomingAppointments: () => {
    const now = new Date();
    return get().appointments.filter(appointment => {
      const appointmentDate = new Date(`${appointment.date} ${appointment.time}`);
      return appointmentDate > now && appointment.status === 'confirmed';
    });
  },
  
  getPastAppointments: () => {
    const now = new Date();
    return get().appointments.filter(appointment => {
      const appointmentDate = new Date(`${appointment.date} ${appointment.time}`);
      return appointmentDate <= now || appointment.status === 'completed';
    });
  }
}));