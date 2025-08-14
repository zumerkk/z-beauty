import React, { useState } from 'react';
import { Check, ArrowLeft, ArrowRight, Calendar, Clock, User, CreditCard } from 'lucide-react';
import Layout from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useServiceStore } from '@/store/serviceStore';
import { useStaffStore } from '@/store/staffStore';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { appointmentService } from '@/services/appointmentService';
import { notificationService } from '@/services/notificationService';
import { useFormSubmit } from '@/hooks/useAsync';
import { toast } from 'sonner';

type BookingStep = 'services' | 'staff' | 'datetime' | 'customer' | 'payment';

const Booking: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { services, selectedServices, selectService, deselectService, getTotalPrice, getTotalDuration } = useServiceStore();
  const { staff, selectedStaff, selectStaff } = useStaffStore();
  const { addAppointment } = useAppointmentStore();
  const { user, isAuthenticated } = useAuth();
  
  const [currentStep, setCurrentStep] = useState<BookingStep>('services');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: ''
  });
  
  // URL'den gelen seçili hizmet varsa otomatik seç
  React.useEffect(() => {
    if (location.state?.selectedService) {
      selectService(location.state.selectedService);
    }
  }, [location.state, selectService]);
  
  const steps = [
    { id: 'services', title: 'Hizmet Seçimi', icon: Calendar },
    { id: 'staff', title: 'Uzman Seçimi', icon: User },
    { id: 'datetime', title: 'Tarih & Saat', icon: Clock },
    { id: 'customer', title: 'Bilgileriniz', icon: User },
    { id: 'payment', title: 'Ödeme', icon: CreditCard }
  ];
  
  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  
  const canProceedToNext = () => {
    switch (currentStep) {
      case 'services':
        return selectedServices.length > 0;
      case 'staff':
        return selectedStaff !== null;
      case 'datetime':
        return selectedDate && selectedTime;
      case 'customer':
        return customerForm.name && customerForm.email && customerForm.phone;
      case 'payment':
        return true;
      default:
        return false;
    }
  };
  
  const handleNext = () => {
    if (!canProceedToNext()) return;
    
    const nextStepIndex = currentStepIndex + 1;
    if (nextStepIndex < steps.length) {
      setCurrentStep(steps[nextStepIndex].id as BookingStep);
    }
  };
  
  const handlePrevious = () => {
    const prevStepIndex = currentStepIndex - 1;
    if (prevStepIndex >= 0) {
      setCurrentStep(steps[prevStepIndex].id as BookingStep);
    }
  };
  
  const { submit: createBooking, loading: bookingLoading } = useFormSubmit(
    async () => {
      if (!selectedServices.length || !selectedStaff || !selectedDate || !selectedTime || !user) {
        throw new Error('Lütfen tüm bilgileri doldurun');
      }

      const staffMember = staff.find(s => s.id === selectedStaff.id);
      if (!staffMember) {
        throw new Error('Seçilen personel bulunamadı');
      }

      // Create appointment via API
      const response = await appointmentService.createAppointment({
        services: selectedServices,
        staffId: selectedStaff.id,
        date: selectedDate,
        time: selectedTime,
        customer: user
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || 'Randevu oluşturulamadı');
      }

      // Add to local store
      addAppointment(response.data);

      // Send confirmation notifications
      await notificationService.sendAppointmentConfirmation({
        appointmentId: response.data.id,
        customerEmail: user.email,
        customerPhone: user.phone,
        type: 'confirmation',
        appointmentDetails: {
          date: selectedDate,
          time: selectedTime,
          services: selectedServices.map(s => s.name),
          staffName: staffMember.name,
          totalPrice: response.data.totalPrice
        }
      });

      return response.data;
    },
    {
      showSuccessToast: true,
      successMessage: 'Randevu başarıyla oluşturuldu!',
      onSuccess: (appointment) => {
        navigate('/payment', { 
          state: { 
            appointmentData: appointment,
            returnUrl: '/profile'
          } 
        });
      }
    }
  );

  const handleBookingComplete = () => {
    if (!isAuthenticated) {
      toast.error('Randevu almak için giriş yapmalısınız');
      navigate('/login');
      return;
    }
    const bookingData = {
      serviceIds: selectedServices.map(s => s.id),
      staffId: selectedStaff?.id || '',
      date: selectedDate,
      time: selectedTime,
      notes: ''
    };
    createBooking(bookingData);
  };
  
  const getAvailableStaff = () => {
    if (selectedServices.length === 0) return [];
    const serviceIds = selectedServices.map(s => s.id);
    return staff.filter(s => serviceIds.some(serviceId => s.serviceIds.includes(serviceId)));
  };
  
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour < 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    return slots;
  };
  
  const generateDateOptions = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  };
  
  return (
    <Layout>
      {/* Progress Header */}
      <div className="glass border-b border-professional sticky top-16 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = step.id === currentStep;
              const isCompleted = index < currentStepIndex;
              
              return (
                <div key={step.id} className="flex items-center animate-fade-in" style={{animationDelay: `${index * 100}ms`}}>
                  <div className={`flex items-center justify-center w-14 h-14 rounded-2xl border-3 transition-all duration-500 shadow-professional ${
                    isCompleted
                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-emerald-200'
                      : isActive
                      ? 'bg-professional-gradient border-pink-500 text-white shadow-pink-200'
                      : 'border-gray-300 text-gray-400 bg-white'
                  }`}>
                    {isCompleted ? <Check size={24} /> : <Icon size={24} />}
                  </div>
                  <div className="ml-4 hidden sm:block">
                    <p className={`text-base font-bold ${
                      isActive ? 'text-pink-600' : isCompleted ? 'text-emerald-600' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-1 mx-6 rounded-full transition-all duration-500 ${
                      isCompleted ? 'bg-emerald-500' : 'bg-gray-300'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Step Content */}
        <Card className="mb-10 glass border-professional shadow-professional-lg">
          <CardHeader className="pb-8">
            <CardTitle className="text-4xl font-bold font-display text-gray-900 animate-fade-in">
              {steps.find(s => s.id === currentStep)?.title}
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            {/* Hizmet Seçimi */}
            {currentStep === 'services' && (
              <div className="space-y-6">
                <p className="text-xl text-gray-700 font-medium mb-8">Almak istediğiniz premium hizmetleri seçin:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {services.map((service) => {
                    const isSelected = selectedServices.some(s => s.id === service.id);
                    
                    return (
                      <div
                        key={service.id}
                        className="cursor-pointer transition-all"
                        onClick={() => isSelected ? deselectService(service.id) : selectService(service)}
                      >
                        <Card
                          className={`transition-all duration-300 hover-lift ${
                            isSelected ? 'ring-3 ring-pink-500 bg-pink-50 shadow-professional-lg' : 'hover:shadow-professional border-professional'
                          }`}
                        >
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-xl text-gray-900">{service.name}</h3>
                            <span className="text-pink-600 font-bold text-xl bg-pink-100 px-3 py-1 rounded-xl">{service.price}₺</span>
                          </div>
                          <p className="text-gray-700 mb-4 leading-relaxed">{service.description}</p>
                          <div className="flex justify-between items-center">
                            <span className="flex items-center text-gray-600 bg-gray-100 px-3 py-1 rounded-xl font-medium">
                              <Clock size={16} className="mr-2" />
                              {service.duration} dakika
                            </span>
                            {isSelected && <span className="text-pink-600 font-bold bg-pink-100 px-3 py-1 rounded-xl">✓ Seçildi</span>}
                          </div>
                        </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Uzman Seçimi */}
            {currentStep === 'staff' && (
              <div className="space-y-6">
                <p className="text-xl text-gray-700 font-medium mb-8">Hizmetinizi yapacak uzman personeli seçin:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {getAvailableStaff().map((staffMember) => {
                    const isSelected = selectedStaff?.id === staffMember.id;
                    
                    return (
                      <div
                        key={staffMember.id}
                        className="cursor-pointer transition-all"
                        onClick={() => selectStaff(staffMember)}
                      >
                        <Card
                          className={`transition-all duration-300 hover-lift ${
                            isSelected ? 'ring-3 ring-pink-500 bg-pink-50 shadow-professional-lg' : 'hover:shadow-professional border-professional'
                          }`}
                        >
                        <CardContent className="p-6">
                          <div className="flex items-center space-x-6">
                            <img
                              src={staffMember.image}
                              alt={staffMember.name}
                              className="w-20 h-20 rounded-2xl object-cover shadow-professional"
                            />
                            <div className="flex-1">
                              <h3 className="font-bold text-xl text-gray-900 mb-1">{staffMember.name}</h3>
                              <p className="text-gray-700 font-medium mb-2">{staffMember.title}</p>
                              <div className="flex items-center mb-2">
                                <span className="text-yellow-500 text-lg">★</span>
                                <span className="text-gray-700 ml-2 font-medium">{staffMember.rating}</span>
                                <span className="text-gray-600 ml-4 bg-gray-100 px-2 py-1 rounded-lg text-sm">{staffMember.experience} yıl deneyim</span>
                              </div>
                              {isSelected && <span className="text-pink-600 font-bold bg-pink-100 px-3 py-1 rounded-xl">✓ Seçildi</span>}
                            </div>
                          </div>
                        </CardContent>
                        </Card>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Tarih & Saat Seçimi */}
            {currentStep === 'datetime' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-xl font-bold text-gray-800 mb-6">Tarih Seçin:</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {generateDateOptions().map((date) => {
                      const dateObj = new Date(date);
                      const isSelected = selectedDate === date;
                      
                      return (
                        <button
                          key={date}
                          onClick={() => setSelectedDate(date)}
                          className={`p-4 rounded-2xl border-2 text-center transition-all duration-300 hover-lift ${
                            isSelected
                              ? 'bg-professional-gradient text-white border-pink-500 shadow-professional'
                              : 'border-gray-300 hover:border-pink-400 hover:bg-pink-50'
                          }`}
                        >
                          <div className="text-sm font-medium">
                            {dateObj.toLocaleDateString('tr-TR', { weekday: 'short' })}
                          </div>
                          <div className="text-lg font-bold">
                            {dateObj.getDate()}
                          </div>
                          <div className="text-xs">
                            {dateObj.toLocaleDateString('tr-TR', { month: 'short' })}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                {selectedDate && (
                  <div>
                    <label className="block text-xl font-bold text-gray-800 mb-6">Saat Seçin:</label>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {generateTimeSlots().map((time) => {
                        const isSelected = selectedTime === time;
                        
                        return (
                          <button
                            key={time}
                            onClick={() => setSelectedTime(time)}
                            className={`p-3 rounded-2xl border-2 text-center transition-all duration-300 hover-lift font-bold ${
                              isSelected
                                ? 'bg-professional-gradient text-white border-pink-500 shadow-professional'
                                : 'border-gray-300 hover:border-pink-400 hover:bg-pink-50'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Müşteri Bilgileri */}
            {currentStep === 'customer' && (
              <div className="space-y-6">
                <p className="text-xl text-gray-700 font-medium mb-8">Randevu için iletişim bilgilerinizi girin:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-3">Ad Soyad *</label>
                    <input
                      type="text"
                      value={customerForm.name}
                      onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                      className="w-full px-4 py-4 border-professional rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 font-medium text-lg"
                      placeholder="Adınız ve soyadınız"
                    />
                  </div>
                  <div>
                    <label className="block text-base font-bold text-gray-800 mb-3">E-posta *</label>
                    <input
                      type="email"
                      value={customerForm.email}
                      onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                      className="w-full px-4 py-4 border-professional rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 font-medium text-lg"
                      placeholder="ornek@email.com"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-base font-bold text-gray-800 mb-3">Telefon *</label>
                    <input
                      type="tel"
                      value={customerForm.phone}
                      onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                      className="w-full px-4 py-4 border-professional rounded-2xl focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all duration-300 font-medium text-lg"
                      placeholder="+90 555 123 4567"
                    />
                  </div>
                </div>
              </div>
            )}
            
            {/* Ödeme */}
            {currentStep === 'payment' && (
              <div className="space-y-6">
                <div className="glass rounded-3xl p-8 border-professional shadow-professional">
                  <h3 className="text-2xl font-bold font-display mb-6 text-gray-900">Randevu Özeti</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Hizmetler:</span>
                      <span>{selectedServices.map(s => s.name).join(', ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Uzman:</span>
                      <span>{selectedStaff?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tarih:</span>
                      <span>{selectedDate && new Date(selectedDate).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saat:</span>
                      <span>{selectedTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Süre:</span>
                      <span>{getTotalDuration()} dakika</span>
                    </div>
                    <div className="border-t-2 border-gray-200 pt-4 flex justify-between font-bold text-2xl">
                      <span>Toplam:</span>
                      <span className="text-pink-600 bg-pink-100 px-4 py-2 rounded-2xl">{getTotalPrice()}₺</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6">
                  <p className="text-emerald-800 text-center font-bold text-lg">
                    💳 Bu demo sürümde ödeme simüle edilmektedir.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStepIndex === 0}
            className="px-8 py-4 rounded-2xl font-bold text-lg border-2 hover-lift transition-all duration-300"
          >
            <ArrowLeft size={24} className="mr-3" />
            Geri
          </Button>
          
          {currentStep === 'payment' ? (
            <Button
              onClick={handleBookingComplete}
              disabled={!canProceedToNext() || bookingLoading}
              className="bg-professional-gradient hover:shadow-professional-lg px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift"
            >
              {bookingLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Randevu oluşturuluyor...</span>
                </div>
              ) : (
                'Randevuyu Tamamla'
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceedToNext()}
              className="bg-professional-gradient hover:shadow-professional-lg px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover-lift"
            >
              İleri
              <ArrowRight size={24} className="ml-3" />
            </Button>
          )}
        </div>
        
        {/* Seçim Özeti */}
        {selectedServices.length > 0 && (
          <Card className="mt-10 glass bg-pink-50 border-professional shadow-professional-lg">
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-bold text-xl text-pink-800">
                    {selectedServices.length} premium hizmet seçildi
                  </p>
                  <p className="text-lg text-pink-600 font-medium">
                    Toplam: {getTotalDuration()} dakika - {getTotalPrice()}₺
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-base text-pink-600 font-medium">
                    {selectedServices.map(s => s.name).join(', ')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default Booking;