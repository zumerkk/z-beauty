import { apiService, mockApiDelay, createMockResponse, ApiResponse } from './api';

export interface NotificationRequest {
  type: 'email' | 'sms' | 'push';
  recipient: string;
  subject?: string;
  message: string;
  templateId?: string;
  data?: Record<string, any>;
}

export interface NotificationResponse {
  id: string;
  status: 'sent' | 'failed' | 'pending';
  message: string;
  sentAt?: string;
}

export interface AppointmentNotification {
  appointmentId: string;
  customerEmail: string;
  customerPhone: string;
  type: 'confirmation' | 'reminder' | 'cancellation' | 'rescheduled';
  appointmentDetails: {
    date: string;
    time: string;
    services: string[];
    staffName: string;
    totalPrice: number;
  };
}

class NotificationService {
  // Mock send email notification
  async sendEmail(emailData: {
    to: string;
    subject: string;
    message: string;
    isHtml?: boolean;
  }): Promise<ApiResponse<NotificationResponse>> {
    await mockApiDelay(1500);
    
    const notification: NotificationResponse = {
      id: 'email_' + Date.now(),
      status: 'sent',
      message: 'E-posta başarıyla gönderildi',
      sentAt: new Date().toISOString()
    };
    
    return createMockResponse(notification);
  }

  // Mock send SMS notification
  async sendSMS(smsData: {
    to: string;
    message: string;
  }): Promise<ApiResponse<NotificationResponse>> {
    await mockApiDelay(1000);
    
    const notification: NotificationResponse = {
      id: 'sms_' + Date.now(),
      status: 'sent',
      message: 'SMS başarıyla gönderildi',
      sentAt: new Date().toISOString()
    };
    
    return createMockResponse(notification);
  }

  // Mock send appointment confirmation
  async sendAppointmentConfirmation(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    await mockApiDelay(2000);
    
    const { appointmentDetails, customerEmail, customerPhone } = notificationData;
    
    // Email notification
    const emailSubject = 'Randevu Onayı - Z-Beauty';
    const emailMessage = `
      Merhaba,
      
      Randevunuz başarıyla oluşturulmuştur.
      
      Randevu Detayları:
      📅 Tarih: ${appointmentDetails.date}
      🕐 Saat: ${appointmentDetails.time}
      💄 Hizmetler: ${appointmentDetails.services.join(', ')}
      👩‍💼 Uzman: ${appointmentDetails.staffName}
      💰 Toplam Tutar: ${appointmentDetails.totalPrice}₺
      
      Randevunuzdan 1 saat önce size hatırlatma mesajı göndereceğiz.
      
      Teşekkürler,
      Z-Beauty Ekibi
    `;
    
    // SMS notification
    const smsMessage = `Z-Beauty: Randevunuz onaylandı. ${appointmentDetails.date} ${appointmentDetails.time} - ${appointmentDetails.staffName}. Toplam: ${appointmentDetails.totalPrice}₺`;
    
    const notifications: NotificationResponse[] = [
      {
        id: 'email_conf_' + Date.now(),
        status: 'sent',
        message: 'Onay e-postası gönderildi',
        sentAt: new Date().toISOString()
      },
      {
        id: 'sms_conf_' + Date.now(),
        status: 'sent',
        message: 'Onay SMS\'i gönderildi',
        sentAt: new Date().toISOString()
      }
    ];
    
    return createMockResponse(notifications);
  }

  // Mock send appointment reminder
  async sendAppointmentReminder(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    await mockApiDelay(1500);
    
    const { appointmentDetails, customerEmail, customerPhone } = notificationData;
    
    const emailSubject = 'Randevu Hatırlatması - Z-Beauty';
    const emailMessage = `
      Merhaba,
      
      Randevunuz yaklaşıyor! 1 saat sonra sizi bekliyoruz.
      
      Randevu Detayları:
      📅 Tarih: ${appointmentDetails.date}
      🕐 Saat: ${appointmentDetails.time}
      💄 Hizmetler: ${appointmentDetails.services.join(', ')}
      👩‍💼 Uzman: ${appointmentDetails.staffName}
      
      Adresimiz: Nişantaşı, İstanbul
      
      Görüşmek üzere,
      Z-Beauty Ekibi
    `;
    
    const smsMessage = `Z-Beauty: Randevunuz 1 saat sonra! ${appointmentDetails.time} - ${appointmentDetails.staffName}. Adres: Nişantaşı, İstanbul`;
    
    const notifications: NotificationResponse[] = [
      {
        id: 'email_rem_' + Date.now(),
        status: 'sent',
        message: 'Hatırlatma e-postası gönderildi',
        sentAt: new Date().toISOString()
      },
      {
        id: 'sms_rem_' + Date.now(),
        status: 'sent',
        message: 'Hatırlatma SMS\'i gönderildi',
        sentAt: new Date().toISOString()
      }
    ];
    
    return createMockResponse(notifications);
  }

  // Mock send cancellation notification
  async sendCancellationNotification(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    await mockApiDelay(1000);
    
    const { appointmentDetails, customerEmail, customerPhone } = notificationData;
    
    const emailSubject = 'Randevu İptali - Z-Beauty';
    const emailMessage = `
      Merhaba,
      
      ${appointmentDetails.date} ${appointmentDetails.time} tarihli randevunuz iptal edilmiştir.
      
      Eğer ödeme yaptıysanız, iade işlemi 3-5 iş günü içinde hesabınıza yansıyacaktır.
      
      Yeni randevu almak için web sitemizi ziyaret edebilirsiniz.
      
      Teşekkürler,
      Z-Beauty Ekibi
    `;
    
    const smsMessage = `Z-Beauty: ${appointmentDetails.date} ${appointmentDetails.time} randevunuz iptal edildi. İade 3-5 iş günü içinde hesabınızda.`;
    
    const notifications: NotificationResponse[] = [
      {
        id: 'email_cancel_' + Date.now(),
        status: 'sent',
        message: 'İptal e-postası gönderildi',
        sentAt: new Date().toISOString()
      },
      {
        id: 'sms_cancel_' + Date.now(),
        status: 'sent',
        message: 'İptal SMS\'i gönderildi',
        sentAt: new Date().toISOString()
      }
    ];
    
    return createMockResponse(notifications);
  }

  // Mock send promotional notification
  async sendPromotionalNotification(data: {
    recipients: string[];
    subject: string;
    message: string;
    type: 'email' | 'sms';
  }): Promise<ApiResponse<NotificationResponse[]>> {
    await mockApiDelay(2500);
    
    const notifications: NotificationResponse[] = data.recipients.map((recipient, index) => ({
      id: `promo_${data.type}_${Date.now()}_${index}`,
      status: 'sent',
      message: `Promosyon ${data.type === 'email' ? 'e-postası' : 'SMS\'i'} gönderildi`,
      sentAt: new Date().toISOString()
    }));
    
    return createMockResponse(notifications);
  }

  // Real API methods (commented out for now)
  /*
  async sendEmail(emailData: {
    to: string;
    subject: string;
    message: string;
    isHtml?: boolean;
  }): Promise<ApiResponse<NotificationResponse>> {
    return apiService.post<NotificationResponse>('/notifications/email', emailData);
  }

  async sendSMS(smsData: {
    to: string;
    message: string;
  }): Promise<ApiResponse<NotificationResponse>> {
    return apiService.post<NotificationResponse>('/notifications/sms', smsData);
  }

  async sendAppointmentConfirmation(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    return apiService.post<NotificationResponse[]>('/notifications/appointment/confirmation', notificationData);
  }

  async sendAppointmentReminder(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    return apiService.post<NotificationResponse[]>('/notifications/appointment/reminder', notificationData);
  }

  async sendCancellationNotification(notificationData: AppointmentNotification): Promise<ApiResponse<NotificationResponse[]>> {
    return apiService.post<NotificationResponse[]>('/notifications/appointment/cancellation', notificationData);
  }
  */
}

export const notificationService = new NotificationService();