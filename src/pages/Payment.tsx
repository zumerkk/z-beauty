import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CreditCard, Lock, Check, ArrowLeft, Calendar, Clock, User, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import Layout from '@/components/layout/Layout';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useCustomerStore } from '@/store/customerStore';
import { paymentService } from '@/services/paymentService';
import { useAsync } from '@/hooks/useAsync';

type PaymentMethod = 'credit-card' | 'debit-card' | 'bank-transfer';

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addAppointment } = useAppointmentStore();
  const { customerInfo, setCustomerInfo } = useCustomerStore();
  
  // Get appointment data from navigation state
  const { appointmentData, returnUrl = '/profile' } = location.state || {};
  
  // Redirect if no appointment data
  React.useEffect(() => {
    if (!appointmentData) {
      toast.error('Randevu bilgileri bulunamadı. Lütfen tekrar deneyin.');
      navigate('/booking');
    }
  }, [appointmentData, navigate]);
  
  
  
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit-card');

  const [paymentCompleted, setPaymentCompleted] = useState(false);
  
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: ''
  });
  
  const [billingInfo, setBillingInfo] = useState({
    firstName: customerInfo?.name?.split(' ')[0] || '',
    lastName: customerInfo?.name?.split(' ')[1] || '',
    email: customerInfo?.email || '',
    phone: customerInfo?.phone || '',
    address: '',
    city: '',
    postalCode: ''
  });
  
  const paymentMethods = [
    {
      id: 'credit-card',
      title: 'Kredi Kartı',
      description: 'Visa, Mastercard, American Express',
      icon: CreditCard
    },
    {
      id: 'debit-card',
      title: 'Banka Kartı',
      description: 'Debit kart ile ödeme',
      icon: CreditCard
    },
    {
      id: 'bank-transfer',
      title: 'Banka Havalesi',
      description: 'Güvenli banka transferi',
      icon: CreditCard
    }
  ];
  
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };
  
  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };
  
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardForm({ ...cardForm, cardNumber: formatted });
  };
  
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatExpiryDate(e.target.value);
    setCardForm({ ...cardForm, expiryDate: formatted });
  };
  
  const { execute: processPayment, loading } = useAsync(
    async () => {
      if (!appointmentData) {
        throw new Error('Randevu bilgileri bulunamadı');
      }

      // Validate payment details
      if (paymentMethod === 'credit-card') {
        if (!paymentService.validateCardNumber(cardForm.cardNumber)) {
          throw new Error('Geçersiz kart numarası');
        }
        if (!paymentService.validateExpiryDate(cardForm.expiryDate)) {
          throw new Error('Geçersiz son kullanma tarihi');
        }
        if (!cardForm.cvv || cardForm.cvv.length < 3) {
          throw new Error('Geçersiz CVV');
        }
        if (!cardForm.cardHolder.trim()) {
          throw new Error('Kart sahibi adı gerekli');
        }
      }

      // Process payment
      const paymentRequest = {
        appointmentId: appointmentData.id,
        amount: appointmentData.totalPrice,
        paymentMethod: (paymentMethod === 'credit-card' || paymentMethod === 'debit-card') ? 'credit_card' as const : 'bank_transfer' as const,
        ...(paymentMethod === 'credit-card' && {
          cardDetails: {
            cardNumber: cardForm.cardNumber,
            expiryDate: cardForm.expiryDate,
            cvv: cardForm.cvv,
            cardholderName: cardForm.cardHolder
          }
        }),
        billingInfo: billingInfo
      };

      const response = await paymentService.processPayment(paymentRequest);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Ödeme işlemi başarısız');
      }

      // Create appointment with payment info
      const finalAppointment = {
        ...appointmentData,
        paymentStatus: 'paid' as const,
        paymentMethod: paymentMethod,
        billingInfo: billingInfo,
        createdAt: new Date().toISOString()
      };
      
      addAppointment(finalAppointment);
      setCustomerInfo(appointmentData.customer);
      setPaymentCompleted(true);
      
      // Redirect to return URL after 3 seconds
      setTimeout(() => {
        navigate(returnUrl);
      }, 3000);
      
      return response.data;
    },
    [],
    {
      immediate: false,
      showSuccessToast: true,
      successMessage: 'Ödeme başarıyla tamamlandı!'
    }
  );

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    await processPayment();
  };
  
  const isProcessing = loading;
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  if (paymentCompleted) {
    return (
      <Layout>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Ödeme Başarılı!</h2>
              <p className="text-gray-600 mb-6">
                Randevunuz başarıyla oluşturuldu. Onay e-postası gönderildi.
              </p>
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Tarih:</strong> {appointmentData && formatDate(appointmentData.date)} - {appointmentData?.time}</p>
                  <p><strong>Hizmetler:</strong> {appointmentData?.services.map(s => s.name).join(', ')}</p>
                  <p><strong>Uzman:</strong> {appointmentData?.staff.name}</p>
                  <p><strong>Toplam:</strong> {appointmentData?.totalPrice}₺</p>
                </div>
              </div>
              <Button onClick={() => navigate('/profile')} className="w-full">
                Randevularımı Görüntüle
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/booking')}
                className="mr-4"
              >
                <ArrowLeft size={16} className="mr-2" />
                Geri
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Ödeme</h1>
            </div>
          </div>
        </div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Payment Method Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Ödeme Yöntemi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon;
                      const isSelected = paymentMethod === method.id;
                      
                      return (
                        <div
                          key={method.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-all ${
                            isSelected ? 'border-pink-500 bg-pink-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                        >
                          <div className="flex items-center">
                            <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                              isSelected ? 'border-pink-500 bg-pink-500' : 'border-gray-300'
                            }`}>
                              {isSelected && <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5" />}
                            </div>
                            <Icon size={20} className="mr-3 text-gray-600" />
                            <div>
                              <p className="font-medium">{method.title}</p>
                              <p className="text-sm text-gray-600">{method.description}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              
              {/* Card Details */}
              {(paymentMethod === 'credit-card' || paymentMethod === 'debit-card') && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Lock size={20} className="mr-2" />
                      Kart Bilgileri
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePayment} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Kart Numarası</label>
                        <input
                          type="text"
                          value={cardForm.cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="1234 5678 9012 3456"
                          maxLength={19}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium mb-2">Son Kullanma</label>
                          <input
                            type="text"
                            value={cardForm.expiryDate}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            maxLength={5}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">CVV</label>
                          <input
                            type="text"
                            value={cardForm.cvv}
                            onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value.replace(/\D/g, '').substring(0, 4) })}
                            placeholder="123"
                            maxLength={4}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                            required
                          />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium mb-2">Kart Sahibi</label>
                        <input
                          type="text"
                          value={cardForm.cardHolder}
                          onChange={(e) => setCardForm({ ...cardForm, cardHolder: e.target.value.toUpperCase() })}
                          placeholder="AD SOYAD"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </form>
                  </CardContent>
                </Card>
              )}
              
              {/* Billing Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Fatura Bilgileri</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Ad</label>
                        <input
                          type="text"
                          value={billingInfo.firstName}
                          onChange={(e) => setBillingInfo({ ...billingInfo, firstName: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Soyad</label>
                        <input
                          type="text"
                          value={billingInfo.lastName}
                          onChange={(e) => setBillingInfo({ ...billingInfo, lastName: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">E-posta</label>
                        <input
                          type="email"
                          value={billingInfo.email}
                          onChange={(e) => setBillingInfo({ ...billingInfo, email: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Telefon</label>
                        <input
                          type="tel"
                          value={billingInfo.phone}
                          onChange={(e) => setBillingInfo({ ...billingInfo, phone: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Adres</label>
                      <textarea
                        value={billingInfo.address}
                        onChange={(e) => setBillingInfo({ ...billingInfo, address: e.target.value })}
                        rows={2}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Şehir</label>
                        <input
                          type="text"
                          value={billingInfo.city}
                          onChange={(e) => setBillingInfo({ ...billingInfo, city: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Posta Kodu</label>
                        <input
                          type="text"
                          value={billingInfo.postalCode}
                          onChange={(e) => setBillingInfo({ ...billingInfo, postalCode: e.target.value })}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Randevu Özeti</CardTitle>
                </CardHeader>
                <CardContent>
                  {appointmentData && (
                    <div className="space-y-4">
                      {/* Appointment Details */}
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center text-gray-600">
                            <Calendar size={16} className="mr-2" />
                            {formatDate(appointmentData.date)}
                          </div>
                          <div className="flex items-center text-gray-600">
                            <Clock size={16} className="mr-2" />
                            {appointmentData.time} ({appointmentData.services.reduce((total, service) => total + service.duration, 0)} dk)
                          </div>
                          <div className="flex items-center text-gray-600">
                            <User size={16} className="mr-2" />
                            {appointmentData.staff.name}
                          </div>
                        </div>
                      </div>
                      
                      {/* Services */}
                      <div className="space-y-3">
                        <h4 className="font-medium">Seçilen Hizmetler</h4>
                        {appointmentData.services.map((service) => (
                          <div key={service.id} className="flex justify-between items-center">
                            <div>
                              <p className="font-medium">{service.name}</p>
                              <p className="text-sm text-gray-600">{service.duration} dk</p>
                            </div>
                            <span className="font-bold">{service.price}₺</span>
                          </div>
                        ))}
                      </div>
                      
                      <hr />
                      
                      {/* Total */}
                      <div className="flex justify-between items-center text-lg font-bold">
                        <span>Toplam</span>
                        <span className="text-pink-600">{appointmentData.totalPrice}₺</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Security Info */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-4">
                    <div className="flex items-center text-green-700">
                      <Lock size={16} className="mr-2" />
                      <span className="text-sm font-medium">Güvenli Ödeme</span>
                    </div>
                    <p className="text-xs text-green-600 mt-1">
                      Tüm ödemeler SSL ile şifrelenir
                    </p>
                  </div>
                  
                  {/* Payment Button */}
                  <Button 
                    onClick={handlePayment}
                    disabled={isProcessing || !appointmentData}
                    className="w-full mt-4"
                    size="lg"
                  >
                    {isProcessing ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Ödeme işleniyor...
                      </div>
                    ) : (
                      <>
                        <Lock className="mr-2" size={16} />
                        {appointmentData?.totalPrice || 0}₺ Güvenli Öde
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Payment;