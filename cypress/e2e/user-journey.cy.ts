describe('Complete User Journey E2E Tests', () => {
  beforeEach(() => {
    // Clear application state
    cy.clearCookies();
    cy.clearLocalStorage();
    
    // Visit the application
    cy.visit('/');
  });

  describe('Customer Journey', () => {
    it('should complete full customer journey from registration to appointment booking', () => {
      // Step 1: Navigate to registration
      cy.get('[data-testid="register-link"]').click();
      cy.url().should('include', '/register');

      // Step 2: Register new customer
      const customerData = {
        name: 'E2E Test Customer',
        email: `e2e-customer-${Date.now()}@test.com`,
        password: 'Password123!',
        phone: '5551234567'
      };

      cy.get('[data-testid="name-input"]').type(customerData.name);
      cy.get('[data-testid="email-input"]').type(customerData.email);
      cy.get('[data-testid="password-input"]').type(customerData.password);
      cy.get('[data-testid="phone-input"]').type(customerData.phone);
      cy.get('[data-testid="register-button"]').click();

      // Verify successful registration
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('Başarıyla kayıt oldunuz').should('be.visible');

      // Step 3: Browse services
      cy.get('[data-testid="services-nav"]').click();
      cy.url().should('include', '/services');
      
      // Verify services are loaded
      cy.get('[data-testid="service-card"]').should('have.length.greaterThan', 0);
      
      // Filter services
      cy.get('[data-testid="category-filter"]').select('Saç Bakımı');
      cy.get('[data-testid="service-card"]').should('be.visible');

      // Step 4: Select a service and navigate to booking
      cy.get('[data-testid="service-card"]').first().within(() => {
        cy.get('[data-testid="book-service-button"]').click();
      });
      
      cy.url().should('include', '/booking');

      // Step 5: Complete booking process
      // Select staff member
      cy.get('[data-testid="staff-selection"]').should('be.visible');
      cy.get('[data-testid="staff-card"]').first().click();
      cy.get('[data-testid="next-step-button"]').click();

      // Select date and time
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      cy.get('[data-testid="date-picker"]').type(tomorrowStr);
      cy.get('[data-testid="time-slot"]').first().click();
      cy.get('[data-testid="next-step-button"]').click();

      // Confirm booking
      cy.get('[data-testid="booking-summary"]').should('be.visible');
      cy.get('[data-testid="notes-textarea"]').type('E2E test appointment');
      cy.get('[data-testid="confirm-booking-button"]').click();

      // Verify booking success
      cy.contains('Randevu başarıyla oluşturuldu').should('be.visible');
      cy.url().should('include', '/appointments');

      // Step 6: View appointments
      cy.get('[data-testid="appointment-card"]').should('have.length.greaterThan', 0);
      
      // Verify appointment details
      cy.get('[data-testid="appointment-card"]').first().within(() => {
        cy.contains('E2E test appointment').should('be.visible');
        cy.contains('Beklemede').should('be.visible');
      });

      // Step 7: Update profile
      cy.get('[data-testid="profile-nav"]').click();
      cy.url().should('include', '/profile');
      
      cy.get('[data-testid="edit-profile-button"]').click();
      cy.get('[data-testid="phone-input"]').clear().type('5559876543');
      cy.get('[data-testid="save-profile-button"]').click();
      
      cy.contains('Profil başarıyla güncellendi').should('be.visible');

      // Step 8: Logout
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();
      
      cy.url().should('include', '/login');
      cy.contains('Başarıyla çıkış yapıldı').should('be.visible');
    });

    it('should handle appointment cancellation flow', () => {
      // Login as existing customer
      cy.login('customer@test.com', 'password123');
      
      // Navigate to appointments
      cy.get('[data-testid="appointments-nav"]').click();
      
      // Cancel an appointment
      cy.get('[data-testid="appointment-card"]').first().within(() => {
        cy.get('[data-testid="cancel-appointment-button"]').click();
      });
      
      // Confirm cancellation
      cy.get('[data-testid="cancel-confirmation-modal"]').should('be.visible');
      cy.get('[data-testid="cancellation-reason"]').select('Kişisel nedenler');
      cy.get('[data-testid="confirm-cancel-button"]').click();
      
      // Verify cancellation
      cy.contains('Randevu başarıyla iptal edildi').should('be.visible');
      cy.get('[data-testid="appointment-card"]').first().within(() => {
        cy.contains('İptal Edildi').should('be.visible');
      });
    });
  });

  describe('Staff Journey', () => {
    it('should complete staff workflow from login to appointment management', () => {
      // Step 1: Staff login
      cy.visit('/staff-login');
      cy.get('[data-testid="email-input"]').type('staff@test.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-button"]').click();
      
      // Verify staff dashboard access
      cy.url().should('include', '/staff/dashboard');
      cy.contains('Staff Dashboard').should('be.visible');

      // Step 2: View today's appointments
      cy.get('[data-testid="todays-appointments"]').should('be.visible');
      cy.get('[data-testid="appointment-list"]').within(() => {
        cy.get('[data-testid="appointment-item"]').should('have.length.greaterThan', 0);
      });

      // Step 3: Update appointment status
      cy.get('[data-testid="appointment-item"]').first().within(() => {
        cy.get('[data-testid="status-dropdown"]').select('Onaylandı');
        cy.get('[data-testid="update-status-button"]').click();
      });
      
      cy.contains('Randevu durumu güncellendi').should('be.visible');

      // Step 4: View schedule
      cy.get('[data-testid="schedule-nav"]').click();
      cy.url().should('include', '/staff/schedule');
      
      // Switch to week view
      cy.get('[data-testid="view-selector"]').select('week');
      cy.get('[data-testid="calendar-view"]').should('be.visible');
      
      // View appointment details
      cy.get('[data-testid="calendar-appointment"]').first().click();
      cy.get('[data-testid="appointment-details-modal"]').should('be.visible');
      cy.get('[data-testid="close-modal-button"]').click();

      // Step 5: Update working hours
      cy.get('[data-testid="settings-nav"]').click();
      cy.get('[data-testid="working-hours-section"]').should('be.visible');
      
      // Update Monday hours
      cy.get('[data-testid="monday-start-time"]').clear().type('08:00');
      cy.get('[data-testid="monday-end-time"]').clear().type('16:00');
      cy.get('[data-testid="save-working-hours-button"]').click();
      
      cy.contains('Çalışma saatleri güncellendi').should('be.visible');

      // Step 6: View performance metrics
      cy.get('[data-testid="performance-nav"]').click();
      cy.url().should('include', '/staff/performance');
      
      cy.get('[data-testid="performance-metrics"]').should('be.visible');
      cy.get('[data-testid="total-appointments"]').should('contain.text', 'Toplam Randevu');
      cy.get('[data-testid="completion-rate"]').should('contain.text', 'Tamamlanma Oranı');
      cy.get('[data-testid="average-rating"]').should('contain.text', 'Ortalama Puan');

      // Step 7: Logout
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();
      
      cy.url().should('include', '/staff-login');
    });
  });

  describe('Admin Journey', () => {
    it('should complete admin workflow for system management', () => {
      // Step 1: Admin login
      cy.visit('/admin-login');
      cy.get('[data-testid="email-input"]').type('admin@test.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-button"]').click();
      
      // Verify admin dashboard access
      cy.url().should('include', '/admin');
      cy.contains('Admin Dashboard').should('be.visible');

      // Step 2: View dashboard statistics
      cy.get('[data-testid="dashboard-stats"]').should('be.visible');
      cy.get('[data-testid="total-customers"]').should('be.visible');
      cy.get('[data-testid="total-revenue"]').should('be.visible');
      cy.get('[data-testid="total-appointments"]').should('be.visible');

      // Step 3: Manage services
      cy.get('[data-testid="services-tab"]').click();
      
      // Create new service
      cy.get('[data-testid="add-service-button"]').click();
      cy.get('[data-testid="service-modal"]').should('be.visible');
      
      cy.get('[data-testid="service-name-input"]').type('E2E Test Service');
      cy.get('[data-testid="service-description-input"]').type('Service created during E2E testing');
      cy.get('[data-testid="service-duration-input"]').type('60');
      cy.get('[data-testid="service-price-input"]').type('150');
      cy.get('[data-testid="service-category-select"]').select('Test Category');
      cy.get('[data-testid="save-service-button"]').click();
      
      cy.contains('Hizmet başarıyla oluşturuldu').should('be.visible');
      
      // Verify service in list
      cy.get('[data-testid="services-table"]').within(() => {
        cy.contains('E2E Test Service').should('be.visible');
      });

      // Step 4: Manage staff
      cy.get('[data-testid="staff-tab"]').click();
      
      // Create new staff member
      cy.get('[data-testid="add-staff-button"]').click();
      cy.get('[data-testid="staff-modal"]').should('be.visible');
      
      cy.get('[data-testid="staff-firstname-input"]').type('E2E');
      cy.get('[data-testid="staff-lastname-input"]').type('Test Staff');
      cy.get('[data-testid="staff-email-input"]').type(`e2e-staff-${Date.now()}@test.com`);
      cy.get('[data-testid="staff-password-input"]').type('Password123!');
      cy.get('[data-testid="staff-phone-input"]').type('5551234567');
      cy.get('[data-testid="staff-specialties-select"]').select(['Saç Bakımı', 'Makyaj']);
      cy.get('[data-testid="save-staff-button"]').click();
      
      cy.contains('Personel başarıyla oluşturuldu').should('be.visible');

      // Step 5: View analytics
      cy.get('[data-testid="analytics-tab"]').click();
      
      cy.get('[data-testid="revenue-chart"]').should('be.visible');
      cy.get('[data-testid="appointment-trends"]').should('be.visible');
      cy.get('[data-testid="popular-services"]').should('be.visible');
      
      // Change date range
      cy.get('[data-testid="date-range-selector"]').select('Bu Ay');
      cy.get('[data-testid="apply-filter-button"]').click();
      
      // Verify charts update
      cy.get('[data-testid="revenue-chart"]').should('be.visible');

      // Step 6: View performance dashboard
      cy.get('[data-testid="performance-tab"]').click();
      
      cy.get('[data-testid="system-health"]').should('be.visible');
      cy.get('[data-testid="cpu-usage"]').should('be.visible');
      cy.get('[data-testid="memory-usage"]').should('be.visible');
      cy.get('[data-testid="response-times"]').should('be.visible');
      
      // Refresh metrics
      cy.get('[data-testid="refresh-metrics-button"]').click();
      cy.contains('Metrikler güncellendi').should('be.visible');

      // Step 7: Manage users
      cy.get('[data-testid="users-tab"]').click();
      
      // Search for user
      cy.get('[data-testid="user-search-input"]').type('e2e-customer');
      cy.get('[data-testid="search-button"]').click();
      
      // View user details
      cy.get('[data-testid="user-row"]').first().within(() => {
        cy.get('[data-testid="view-user-button"]').click();
      });
      
      cy.get('[data-testid="user-details-modal"]').should('be.visible');
      cy.get('[data-testid="close-modal-button"]').click();

      // Step 8: Logout
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();
      
      cy.url().should('include', '/admin-login');
    });
  });

  describe('Error Scenarios', () => {
    it('should handle network errors gracefully', () => {
      // Simulate network failure
      cy.intercept('GET', '/api/services', { forceNetworkError: true }).as('networkError');
      
      cy.visit('/services');
      cy.wait('@networkError');
      
      // Verify error message
      cy.contains('Bağlantı hatası').should('be.visible');
      cy.get('[data-testid="retry-button"]').should('be.visible');
      
      // Retry and succeed
      cy.intercept('GET', '/api/services', { fixture: 'services.json' }).as('servicesSuccess');
      cy.get('[data-testid="retry-button"]').click();
      cy.wait('@servicesSuccess');
      
      cy.get('[data-testid="service-card"]').should('be.visible');
    });

    it('should handle validation errors properly', () => {
      cy.visit('/register');
      
      // Submit form with invalid data
      cy.get('[data-testid="name-input"]').type('A'); // Too short
      cy.get('[data-testid="email-input"]').type('invalid-email'); // Invalid format
      cy.get('[data-testid="password-input"]').type('123'); // Too short
      cy.get('[data-testid="register-button"]').click();
      
      // Verify validation errors
      cy.contains('Ad en az 2 karakter olmalıdır').should('be.visible');
      cy.contains('Geçerli bir e-posta adresi girin').should('be.visible');
      cy.contains('Şifre en az 6 karakter olmalıdır').should('be.visible');
      
      // Fix errors and submit
      cy.get('[data-testid="name-input"]').clear().type('Valid Name');
      cy.get('[data-testid="email-input"]').clear().type('valid@email.com');
      cy.get('[data-testid="password-input"]').clear().type('ValidPassword123!');
      cy.get('[data-testid="phone-input"]').type('5551234567');
      cy.get('[data-testid="register-button"]').click();
      
      // Verify success
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('should handle session expiration', () => {
      // Login
      cy.login('customer@test.com', 'password123');
      
      // Simulate token expiration
      cy.window().then((win) => {
        win.localStorage.setItem('token', 'expired-token');
      });
      
      // Try to access protected route
      cy.visit('/profile');
      
      // Should redirect to login
      cy.url().should('include', '/login');
      cy.contains('Oturum süreniz doldu').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    it('should work properly on mobile devices', () => {
      cy.viewport('iphone-x');
      
      cy.visit('/');
      
      // Test mobile navigation
      cy.get('[data-testid="mobile-menu-button"]').click();
      cy.get('[data-testid="mobile-menu"]').should('be.visible');
      
      // Navigate to services
      cy.get('[data-testid="mobile-services-link"]').click();
      cy.url().should('include', '/services');
      
      // Test service cards on mobile
      cy.get('[data-testid="service-card"]').should('be.visible');
      cy.get('[data-testid="service-card"]').first().should('have.css', 'width');
      
      // Test booking flow on mobile
      cy.get('[data-testid="service-card"]').first().within(() => {
        cy.get('[data-testid="book-service-button"]').click();
      });
      
      cy.url().should('include', '/booking');
      cy.get('[data-testid="booking-form"]').should('be.visible');
    });

    it('should work properly on tablet devices', () => {
      cy.viewport('ipad-2');
      
      cy.visit('/');
      
      // Test tablet layout
      cy.get('[data-testid="hero-section"]').should('be.visible');
      cy.get('[data-testid="services-preview"]').should('be.visible');
      
      // Test navigation
      cy.get('[data-testid="services-nav"]').click();
      cy.get('[data-testid="service-grid"]').should('be.visible');
      
      // Verify responsive grid
      cy.get('[data-testid="service-card"]').should('have.length.greaterThan', 0);
    });
  });

  describe('Accessibility', () => {
    it('should be accessible with keyboard navigation', () => {
      cy.visit('/');
      
      // Test keyboard navigation
      cy.get('body').tab();
      cy.focused().should('have.attr', 'data-testid', 'services-nav');
      
      cy.focused().tab();
      cy.focused().should('have.attr', 'data-testid', 'staff-nav');
      
      // Navigate to services with Enter key
      cy.get('[data-testid="services-nav"]').focus().type('{enter}');
      cy.url().should('include', '/services');
      
      // Test form accessibility
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').should('have.attr', 'aria-label');
      cy.get('[data-testid="password-input"]').should('have.attr', 'aria-label');
    });

    it('should have proper ARIA labels and roles', () => {
      cy.visit('/');
      
      // Check main navigation
      cy.get('[data-testid="main-nav"]').should('have.attr', 'role', 'navigation');
      
      // Check buttons
      cy.get('[data-testid="cta-button"]').should('have.attr', 'role', 'button');
      
      // Check form elements
      cy.visit('/register');
      cy.get('[data-testid="register-form"]').should('have.attr', 'role', 'form');
      cy.get('[data-testid="name-input"]').should('have.attr', 'aria-required', 'true');
    });
  });
});