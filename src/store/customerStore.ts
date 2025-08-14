import { create } from 'zustand';

export interface CustomerInfo {
  name: string;
  email: string;
  phone: string;
}

interface CustomerStore {
  customerInfo: CustomerInfo | null;
  setCustomerInfo: (info: CustomerInfo) => void;
  clearCustomerInfo: () => void;
}

export const useCustomerStore = create<CustomerStore>((set) => ({
  customerInfo: null,
  
  setCustomerInfo: (info) => {
    set({ customerInfo: info });
  },
  
  clearCustomerInfo: () => {
    set({ customerInfo: null });
  }
}));