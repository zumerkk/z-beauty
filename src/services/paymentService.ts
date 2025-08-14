import { apiService, mockApiDelay, createMockResponse, ApiResponse } from './api';

export interface PaymentRequest {
  appointmentId: string;
  amount: number;
  paymentMethod: 'credit_card' | 'bank_transfer';
  cardDetails?: {
    cardNumber: string;
    expiryDate: string;
    cvv: string;
    cardholderName: string;
  };
  bankDetails?: {
    accountNumber: string;
    routingNumber: string;
  };
}

export interface PaymentResponse {
  transactionId: string;
  status: 'success' | 'failed' | 'pending';
  amount: number;
  paymentMethod: string;
  processedAt: string;
  message?: string;
}

export interface PaymentHistory {
  id: string;
  appointmentId: string;
  amount: number;
  paymentMethod: string;
  status: string;
  transactionId: string;
  createdAt: string;
}

class PaymentService {
  // Mock process payment
  async processPayment(paymentData: PaymentRequest): Promise<ApiResponse<PaymentResponse>> {
    await mockApiDelay(3000); // Simulate payment processing time
    
    // Mock payment validation
    if (paymentData.paymentMethod === 'credit_card' && paymentData.cardDetails) {
      const { cardNumber, cvv } = paymentData.cardDetails;
      
      // Mock validation - fail if card number starts with '0000'
      if (cardNumber.startsWith('0000')) {
        return createMockResponse({
          transactionId: '',
          status: 'failed' as const,
          amount: paymentData.amount,
          paymentMethod: paymentData.paymentMethod,
          processedAt: new Date().toISOString(),
          message: 'Geçersiz kart bilgileri'
        }, false);
      }
      
      // Mock successful payment
      const paymentResponse: PaymentResponse = {
        transactionId: 'txn_' + Date.now(),
        status: 'success',
        amount: paymentData.amount,
        paymentMethod: paymentData.paymentMethod,
        processedAt: new Date().toISOString(),
        message: 'Ödeme başarıyla tamamlandı'
      };
      
      return createMockResponse(paymentResponse);
    }
    
    if (paymentData.paymentMethod === 'bank_transfer') {
      // Mock bank transfer - always successful for demo
      const paymentResponse: PaymentResponse = {
        transactionId: 'bank_' + Date.now(),
        status: 'pending',
        amount: paymentData.amount,
        paymentMethod: paymentData.paymentMethod,
        processedAt: new Date().toISOString(),
        message: 'Banka transferi işleme alındı. 1-2 iş günü içinde onaylanacaktır.'
      };
      
      return createMockResponse(paymentResponse);
    }
    
    return createMockResponse(null as any, false);
  }

  // Mock get payment history
  async getPaymentHistory(customerId?: string): Promise<ApiResponse<PaymentHistory[]>> {
    await mockApiDelay(1000);
    
    const mockHistory: PaymentHistory[] = [
      {
        id: 'pay_001',
        appointmentId: 'apt_001',
        amount: 150,
        paymentMethod: 'credit_card',
        status: 'success',
        transactionId: 'txn_1234567890',
        createdAt: '2024-01-10T14:30:00Z'
      },
      {
        id: 'pay_002',
        appointmentId: 'apt_002',
        amount: 200,
        paymentMethod: 'bank_transfer',
        status: 'pending',
        transactionId: 'bank_0987654321',
        createdAt: '2024-01-08T10:15:00Z'
      }
    ];
    
    return createMockResponse(mockHistory);
  }

  // Mock verify payment
  async verifyPayment(transactionId: string): Promise<ApiResponse<PaymentResponse>> {
    await mockApiDelay(1500);
    
    const paymentResponse: PaymentResponse = {
      transactionId,
      status: 'success',
      amount: 150,
      paymentMethod: 'credit_card',
      processedAt: new Date().toISOString(),
      message: 'Ödeme doğrulandı'
    };
    
    return createMockResponse(paymentResponse);
  }

  // Mock refund payment
  async refundPayment(transactionId: string, amount?: number): Promise<ApiResponse<{ message: string; refundId: string }>> {
    await mockApiDelay(2000);
    
    const refundResponse = {
      message: 'İade işlemi başlatıldı. 3-5 iş günü içinde hesabınıza yansıyacaktır.',
      refundId: 'ref_' + Date.now()
    };
    
    return createMockResponse(refundResponse);
  }

  // Validate card number (basic Luhn algorithm)
  validateCardNumber(cardNumber: string): boolean {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    
    if (!/^\d{13,19}$/.test(cleanNumber)) {
      return false;
    }
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cleanNumber[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  }

  // Validate expiry date
  validateExpiryDate(expiryDate: string): boolean {
    const [month, year] = expiryDate.split('/');
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear() % 100;
    const currentMonth = currentDate.getMonth() + 1;
    
    const expMonth = parseInt(month);
    const expYear = parseInt(year);
    
    if (expMonth < 1 || expMonth > 12) {
      return false;
    }
    
    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
      return false;
    }
    
    return true;
  }

  // Real API methods (commented out for now)
  /*
  async processPayment(paymentData: PaymentRequest): Promise<ApiResponse<PaymentResponse>> {
    return apiService.post<PaymentResponse>('/payments/process', paymentData);
  }

  async getPaymentHistory(customerId?: string): Promise<ApiResponse<PaymentHistory[]>> {
    const endpoint = customerId ? `/payments/history/${customerId}` : '/payments/history';
    return apiService.get<PaymentHistory[]>(endpoint);
  }

  async verifyPayment(transactionId: string): Promise<ApiResponse<PaymentResponse>> {
    return apiService.get<PaymentResponse>(`/payments/verify/${transactionId}`);
  }

  async refundPayment(transactionId: string, amount?: number): Promise<ApiResponse<{ message: string; refundId: string }>> {
    return apiService.post<{ message: string; refundId: string }>(`/payments/refund/${transactionId}`, { amount });
  }
  */
}

export const paymentService = new PaymentService();