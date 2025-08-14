describe('Appointment Booking Flow', () => {
  beforeEach(() => {
    // Clear any existing sessions
    cy.clearCookies();
    cy.clearLocalStorage();

    // Mock authentication
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          user: {
            _id: '1',
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            role: 'customer'
          },
          token: 'mock-jwt-token'
        }
      }
    }).as('loginRequest');

    // Mock services data
    cy.intercept('GET', '/api/services', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          services: [
            {
              _id: 'service1',
              name: 'Saç Kesimi',
              description: 'Profesyonel saç kesimi',
              duration: 60,
              price: 150,
              category: 'Saç Bakımı',
              isActive: true
            },
            {
              _id: 'service2',
              name: 'Makyaj',
              description: 'Özel gün makyajı',
              duration: 90,
              price: 200,
              category: 'Makyaj',
              isActive: true
            }
          ]
        }
      }
    }).as('getServices');

    // Mock staff data
    cy.intercept('GET', '/api/staff', {
      statusCode: 200,
      body: {
        success: true,
        data: {
          staff: [
            {
              _id: 'staff1',
              firstName: 'Ayşe',
              lastName: 'Yılmaz',
              email: 'ayse@zbeauty.com',
              role: 'staff',
              specialties: ['Saç Bakımı'],
              rating: 4.8
            },
            {
              _id: 'staff2',
              firstName: 'Fatma',
              lastName: 'Demir',
              email: 'fatma@zbeauty.com',
              role: 'staff',
              specialties: ['Makyaj'],
              rating: 4.9
            }
          ]
        }
      }
    }).as('getStaff');

    // Login first
    cy.visit('/login');
    cy.get('[data-testid="email-input"]').type('test@example.com');
    cy.get('[data-testid="password-input"]').type('password123');
    cy.get('[data-testid="login-button"]').click();
    cy.wait('@loginRequest');
  });

  describe('Service Selection', () => {
    it('should display available services', () => {
      cy.visit('/booking');
      cy.wait('@getServices');
      
      cy.get('[data-testid="service-card"]').should('have.length', 2);
      cy.contains('Saç Kesimi').should('be.visible');
      cy.contains('Makyaj').should('be.visible');
      cy.contains('150 ₺').should('be.visible');
      cy.contains('200 ₺').should('be.visible');
    });

    it('should filter services by category', () => {
      cy.visit('/booking');
      cy.wait('@getServices');
      
      cy.get('[data-testid="category-filter"]').select('Saç Bakımı');
      cy.get('[data-testid="service-card"]').should('have.length', 1);
      cy.contains('Saç Kesimi').should('be.visible');
      cy.contains('Makyaj').should('not.exist');
    });

    it('should select a service', () => {
      cy.visit('/booking');
      cy.wait('@getServices');
      
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="selected-service"]').should('contain', 'Saç Kesimi');
      cy.get('[data-testid="next-step-button"]').should('be.enabled');
    });
  });

  describe('Staff Selection', () => {
    beforeEach(() => {
      cy.visit('/booking');
      cy.wait('@getServices');
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      cy.wait('@getStaff');
    });

    it('should display available staff', () => {
      cy.get('[data-testid="staff-card"]').should('have.length', 2);
      cy.contains('Ayşe Yılmaz').should('be.visible');
      cy.contains('Fatma Demir').should('be.visible');
      cy.contains('4.8').should('be.visible');
      cy.contains('4.9').should('be.visible');
    });

    it('should filter staff by specialty', () => {
      cy.get('[data-testid="specialty-filter"]').select('Saç Bakımı');
      cy.get('[data-testid="staff-card"]').should('have.length', 1);
      cy.contains('Ayşe Yılmaz').should('be.visible');
      cy.contains('Fatma Demir').should('not.exist');
    });

    it('should select a staff member', () => {
      cy.get('[data-testid="staff-staff1"]').click();
      cy.get('[data-testid="selected-staff"]').should('contain', 'Ayşe Yılmaz');
      cy.get('[data-testid="next-step-button"]').should('be.enabled');
    });
  });

  describe('Date and Time Selection', () => {
    beforeEach(() => {
      // Mock available slots
      cy.intercept('GET', '/api/appointments/available-slots*', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            slots: [
              { time: '09:00', available: true },
              { time: '10:00', available: true },
              { time: '11:00', available: false },
              { time: '14:00', available: true },
              { time: '15:00', available: true }
            ]
          }
        }
      }).as('getAvailableSlots');

      cy.visit('/booking');
      cy.wait('@getServices');
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      cy.wait('@getStaff');
      cy.get('[data-testid="staff-staff1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
    });

    it('should display date picker', () => {
      cy.get('[data-testid="date-picker"]').should('be.visible');
      cy.get('[data-testid="calendar"]').should('be.visible');
    });

    it('should not allow past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      cy.get('[data-testid="date-picker"]').type(yesterdayStr);
      cy.contains('Geçmiş tarih seçilemez').should('be.visible');
    });

    it('should display available time slots for selected date', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      cy.get('[data-testid="date-picker"]').type(tomorrowStr);
      cy.wait('@getAvailableSlots');
      
      cy.get('[data-testid="time-slot"]').should('have.length', 5);
      cy.get('[data-testid="time-09:00"]').should('be.enabled');
      cy.get('[data-testid="time-10:00"]').should('be.enabled');
      cy.get('[data-testid="time-11:00"]').should('be.disabled');
      cy.get('[data-testid="time-14:00"]').should('be.enabled');
      cy.get('[data-testid="time-15:00"]').should('be.enabled');
    });

    it('should select date and time', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      cy.get('[data-testid="date-picker"]').type(tomorrowStr);
      cy.wait('@getAvailableSlots');
      cy.get('[data-testid="time-09:00"]').click();
      
      cy.get('[data-testid="selected-datetime"]').should('contain', '09:00');
      cy.get('[data-testid="next-step-button"]').should('be.enabled');
    });
  });

  describe('Booking Confirmation', () => {
    beforeEach(() => {
      // Complete all previous steps
      cy.intercept('GET', '/api/appointments/available-slots*', {
        statusCode: 200,
        body: {
          success: true,
          data: {
            slots: [
              { time: '09:00', available: true },
              { time: '10:00', available: true }
            ]
          }
        }
      }).as('getAvailableSlots');

      cy.visit('/booking');
      cy.wait('@getServices');
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      cy.wait('@getStaff');
      cy.get('[data-testid="staff-staff1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      cy.get('[data-testid="date-picker"]').type(tomorrowStr);
      cy.wait('@getAvailableSlots');
      cy.get('[data-testid="time-09:00"]').click();
      cy.get('[data-testid="next-step-button"]').click();
    });

    it('should display booking summary', () => {
      cy.get('[data-testid="booking-summary"]').should('be.visible');
      cy.contains('Saç Kesimi').should('be.visible');
      cy.contains('Ayşe Yılmaz').should('be.visible');
      cy.contains('09:00').should('be.visible');
      cy.contains('150 ₺').should('be.visible');
    });

    it('should allow adding notes', () => {
      cy.get('[data-testid="notes-textarea"]').type('Özel isteklerim var');
      cy.get('[data-testid="notes-textarea"]').should('have.value', 'Özel isteklerim var');
    });

    it('should create appointment successfully', () => {
      // Mock successful appointment creation
      cy.intercept('POST', '/api/appointments', {
        statusCode: 201,
        body: {
          success: true,
          data: {
            appointment: {
              _id: 'appointment1',
              service: 'service1',
              staff: 'staff1',
              customer: '1',
              date: new Date().toISOString(),
              time: '09:00',
              status: 'pending',
              notes: 'Özel isteklerim var'
            }
          }
        }
      }).as('createAppointment');

      cy.get('[data-testid="notes-textarea"]').type('Özel isteklerim var');
      cy.get('[data-testid="confirm-booking-button"]').click();
      
      cy.wait('@createAppointment');
      cy.contains('Randevu başarıyla oluşturuldu').should('be.visible');
      cy.url().should('include', '/appointments');
    });

    it('should handle booking errors', () => {
      // Mock failed appointment creation
      cy.intercept('POST', '/api/appointments', {
        statusCode: 400,
        body: {
          success: false,
          error: 'Seçilen saat artık müsait değil'
        }
      }).as('createAppointment');

      cy.get('[data-testid="confirm-booking-button"]').click();
      
      cy.wait('@createAppointment');
      cy.contains('Seçilen saat artık müsait değil').should('be.visible');
    });
  });

  describe('Navigation', () => {
    it('should allow going back to previous steps', () => {
      cy.visit('/booking');
      cy.wait('@getServices');
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      
      cy.get('[data-testid="back-button"]').click();
      cy.get('[data-testid="service-selection"]').should('be.visible');
    });

    it('should show progress indicator', () => {
      cy.visit('/booking');
      cy.get('[data-testid="progress-indicator"]').should('be.visible');
      cy.get('[data-testid="step-1"]').should('have.class', 'active');
      
      cy.wait('@getServices');
      cy.get('[data-testid="service-service1"]').click();
      cy.get('[data-testid="next-step-button"]').click();
      
      cy.get('[data-testid="step-2"]').should('have.class', 'active');
    });
  });
});