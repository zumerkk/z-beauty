describe('Authentication Flow', () => {
  beforeEach(() => {
    // Clear any existing sessions
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  describe('Login', () => {
    it('should display login form', () => {
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').should('be.visible');
      cy.get('[data-testid="password-input"]').should('be.visible');
      cy.get('[data-testid="login-button"]').should('be.visible');
      cy.contains('Giriş Yap').should('be.visible');
    });

    it('should show validation errors for empty fields', () => {
      cy.visit('/login');
      cy.get('[data-testid="login-button"]').click();
      cy.contains('E-posta gerekli').should('be.visible');
      cy.contains('Şifre gerekli').should('be.visible');
    });

    it('should show error for invalid email format', () => {
      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('invalid-email');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-button"]').click();
      cy.contains('Geçerli bir e-posta adresi girin').should('be.visible');
    });

    it('should login successfully with valid credentials', () => {
      // Mock successful login response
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

      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('test@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-button"]').click();

      cy.wait('@loginRequest');
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('Başarıyla giriş yaptınız').should('be.visible');
    });

    it('should show error for invalid credentials', () => {
      // Mock failed login response
      cy.intercept('POST', '/api/auth/login', {
        statusCode: 401,
        body: {
          success: false,
          error: 'Geçersiz e-posta veya şifre'
        }
      }).as('loginRequest');

      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('wrong@example.com');
      cy.get('[data-testid="password-input"]').type('wrongpassword');
      cy.get('[data-testid="login-button"]').click();

      cy.wait('@loginRequest');
      cy.contains('Geçersiz e-posta veya şifre').should('be.visible');
      cy.url().should('include', '/login');
    });

    it('should redirect to login page when accessing protected route', () => {
      cy.visit('/profile');
      cy.url().should('include', '/login');
    });
  });

  describe('Registration', () => {
    it('should display registration form', () => {
      cy.visit('/register');
      cy.get('[data-testid="name-input"]').should('be.visible');
      cy.get('[data-testid="email-input"]').should('be.visible');
      cy.get('[data-testid="password-input"]').should('be.visible');
      cy.get('[data-testid="phone-input"]').should('be.visible');
      cy.get('[data-testid="register-button"]').should('be.visible');
      cy.contains('Kayıt Ol').should('be.visible');
    });

    it('should show validation errors for empty fields', () => {
      cy.visit('/register');
      cy.get('[data-testid="register-button"]').click();
      cy.contains('Ad gerekli').should('be.visible');
      cy.contains('E-posta gerekli').should('be.visible');
      cy.contains('Şifre gerekli').should('be.visible');
      cy.contains('Telefon gerekli').should('be.visible');
    });

    it('should register successfully with valid data', () => {
      // Mock successful registration response
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 201,
        body: {
          success: true,
          data: {
            user: {
              _id: '2',
              firstName: 'New',
              lastName: 'User',
              email: 'newuser@example.com',
              role: 'customer'
            },
            token: 'mock-jwt-token'
          }
        }
      }).as('registerRequest');

      cy.visit('/register');
      cy.get('[data-testid="name-input"]').type('New User');
      cy.get('[data-testid="email-input"]').type('newuser@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="phone-input"]').type('5551234567');
      cy.get('[data-testid="register-button"]').click();

      cy.wait('@registerRequest');
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('Başarıyla kayıt oldunuz').should('be.visible');
    });

    it('should show error for existing email', () => {
      // Mock failed registration response
      cy.intercept('POST', '/api/auth/register', {
        statusCode: 400,
        body: {
          success: false,
          error: 'Bu e-posta adresi zaten kullanımda'
        }
      }).as('registerRequest');

      cy.visit('/register');
      cy.get('[data-testid="name-input"]').type('Test User');
      cy.get('[data-testid="email-input"]').type('existing@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="phone-input"]').type('5551234567');
      cy.get('[data-testid="register-button"]').click();

      cy.wait('@registerRequest');
      cy.contains('Bu e-posta adresi zaten kullanımda').should('be.visible');
      cy.url().should('include', '/register');
    });

    it('should navigate to login page from registration', () => {
      cy.visit('/register');
      cy.get('[data-testid="login-link"]').click();
      cy.url().should('include', '/login');
    });
  });

  describe('Logout', () => {
    beforeEach(() => {
      // Mock login to set up authenticated state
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

      cy.visit('/login');
      cy.get('[data-testid="email-input"]').type('test@example.com');
      cy.get('[data-testid="password-input"]').type('password123');
      cy.get('[data-testid="login-button"]').click();
      cy.wait('@loginRequest');
    });

    it('should logout successfully', () => {
      // Mock logout response
      cy.intercept('POST', '/api/auth/logout', {
        statusCode: 200,
        body: {
          success: true,
          message: 'Başarıyla çıkış yapıldı'
        }
      }).as('logoutRequest');

      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();

      cy.wait('@logoutRequest');
      cy.url().should('include', '/login');
      cy.contains('Başarıyla çıkış yapıldı').should('be.visible');
    });

    it('should clear user data on logout', () => {
      cy.get('[data-testid="user-menu"]').click();
      cy.get('[data-testid="logout-button"]').click();

      // Try to access protected route
      cy.visit('/profile');
      cy.url().should('include', '/login');
    });
  });

  describe('Password Reset', () => {
    it('should display forgot password form', () => {
      cy.visit('/login');
      cy.get('[data-testid="forgot-password-link"]').click();
      cy.url().should('include', '/forgot-password');
      cy.get('[data-testid="email-input"]').should('be.visible');
      cy.get('[data-testid="reset-button"]').should('be.visible');
    });

    it('should send reset email successfully', () => {
      cy.intercept('POST', '/api/auth/forgot-password', {
        statusCode: 200,
        body: {
          success: true,
          message: 'Şifre sıfırlama e-postası gönderildi'
        }
      }).as('forgotPasswordRequest');

      cy.visit('/forgot-password');
      cy.get('[data-testid="email-input"]').type('test@example.com');
      cy.get('[data-testid="reset-button"]').click();

      cy.wait('@forgotPasswordRequest');
      cy.contains('Şifre sıfırlama e-postası gönderildi').should('be.visible');
    });
  });
});