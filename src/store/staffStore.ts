import { create } from 'zustand';

export interface Staff {
  id: string;
  name: string;
  specialties: string[];
  avatar: string;
  image: string;
  title?: string;
  rating: number;
  experience: string;
  available: boolean;
  serviceIds: string[];
  phone: string;
  email: string;
  workingHours: string;
}

interface StaffStore {
  staff: Staff[];
  selectedStaff: Staff | null;
  addStaff: (staff: Staff) => void;
  updateStaff: (id: string, updates: Partial<Staff>) => void;
  deleteStaff: (id: string) => void;
  getStaffById: (id: string) => Staff | undefined;
  selectStaff: (staff: Staff) => void;
  clearSelectedStaff: () => void;
}

const mockStaff: Staff[] = [
  {
    id: '1',
    name: 'Ayşe Demir',
    specialties: ['Saç Kesimi', 'Saç Boyama', 'Keratin Bakımı'],
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20hairstylist%20portrait%20studio%20lighting&image_size=square',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20hairstylist%20portrait%20studio%20lighting&image_size=square',
    title: 'Uzman Kuaför',
    rating: 4.9,
    experience: '8 yıl',
    available: true,
    serviceIds: ['1', '2'],
     phone: '+90 532 123 4567',
     email: 'ayse.demir@zbeauty.com',
     workingHours: '09:00 - 18:00'
  },
  {
    id: '2',
    name: 'Mehmet Kaya',
    specialties: ['Saç Kesimi', 'Sakal Tıraşı', 'Saç Şekillendirme'],
    avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20barber%20portrait%20studio%20lighting&image_size=square',
    image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20barber%20portrait%20studio%20lighting&image_size=square',
    title: 'Berber Ustası',
    rating: 4.8,
    experience: '6 yıl',
    available: true,
    serviceIds: ['1', '3'],
     phone: '+90 532 234 5678',
     email: 'mehmet.kaya@zbeauty.com',
     workingHours: '10:00 - 19:00'
   },
   {
     id: '3',
     name: 'Fatma Özkan',
     specialties: ['Makyaj', 'Kaş Dizaynı', 'Cilt Bakımı'],
     avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20makeup%20artist%20portrait%20studio%20lighting&image_size=square',
     image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20makeup%20artist%20portrait%20studio%20lighting&image_size=square',
     title: 'Makyaj Uzmanı',
     rating: 4.9,
     experience: '10 yıl',
     available: true,
     serviceIds: ['3', '4'],
     phone: '+90 532 345 6789',
     email: 'fatma.ozkan@zbeauty.com',
     workingHours: '11:00 - 20:00'
   },
   {
     id: '4',
     name: 'Can Yılmaz',
     specialties: ['Masaj', 'Cilt Bakımı', 'Aromaterapi'],
     avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20massage%20therapist%20portrait%20studio%20lighting&image_size=square',
     image: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20massage%20therapist%20portrait%20studio%20lighting&image_size=square',
     title: 'Masaj Terapisti',
     rating: 4.7,
     experience: '5 yıl',
     available: false,
     serviceIds: ['3', '5'],
     phone: '+90 532 456 7890',
     email: 'can.yilmaz@zbeauty.com',
     workingHours: '12:00 - 21:00'
  }
];

export const useStaffStore = create<StaffStore>((set, get) => ({
  staff: mockStaff,
  selectedStaff: null,
  
  addStaff: (newStaff) => {
    set((state) => ({
      staff: [...state.staff, newStaff]
    }));
  },
  
  updateStaff: (id, updates) => {
    set((state) => ({
      staff: state.staff.map(staff => 
        staff.id === id ? { ...staff, ...updates } : staff
      )
    }));
  },
  
  deleteStaff: (id) => {
    set((state) => ({
      staff: state.staff.filter(staff => staff.id !== id)
    }));
  },
  
  getStaffById: (id) => {
    return get().staff.find(staff => staff.id === id);
  },
  
  selectStaff: (staff) => {
    set({ selectedStaff: staff });
  },
  
  clearSelectedStaff: () => {
    set({ selectedStaff: null });
  }
}));