/// <reference types="cypress" />

// Custom commands for Z-Beauty application

// Login command
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.visit('/login');
  cy.get('[data-testid="email-input"]').type(email);
  cy.get('[data-testid="password-input"]').type(password);
  cy.get('[data-testid="login-button"]').click();
  cy.url().should('not.include', '/login');
});

// Register command
Cypress.Commands.add('register', (userData: {
  name: string;
  email: string;
  password: string;
  phone: string;
}) => {
  cy.visit('/register');
  cy.get('[data-testid="name-input"]').type(userData.name);
  cy.get('[data-testid="email-input"]').type(userData.email);
  cy.get('[data-testid="password-input"]').type(userData.password);
  cy.get('[data-testid="phone-input"]').type(userData.phone);
  cy.get('[data-testid="register-button"]').click();
  cy.url().should('not.include', '/register');
});

// Create appointment command
Cypress.Commands.add('createAppointment', (appointmentData: {
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
}) => {
  cy.visit('/booking');
  cy.get(`[data-testid="service-${appointmentData.serviceId}"]`).click();
  cy.get(`[data-testid="staff-${appointmentData.staffId}"]`).click();
  cy.get('[data-testid="date-picker"]').type(appointmentData.date);
  cy.get(`[data-testid="time-${appointmentData.time}"]`).click();
  cy.get('[data-testid="book-appointment-button"]').click();
  cy.contains('Randevu başarıyla oluşturuldu').should('be.visible');
});

// Helper commands
Cypress.Commands.add('getByTestId', (testId: string) => {
  return cy.get(`[data-testid="${testId}"]`);
});

Cypress.Commands.add('waitForApiResponse', (alias: string, timeout = 10000) => {
  cy.wait(alias, { timeout });
});

Cypress.Commands.add('mockApiResponse', (method: string, url: string, response: any) => {
  cy.intercept(method, url, response).as('apiCall');
});

// Database seeding commands (for testing)
Cypress.Commands.add('seedDatabase', () => {
  cy.request('POST', '/api/test/seed-database');
});

Cypress.Commands.add('clearDatabase', () => {
  cy.request('POST', '/api/test/clear-database');
});

// Authentication helpers
Cypress.Commands.add('loginAsAdmin', () => {
  cy.login('admin@zbeauty.com', 'admin123');
});

Cypress.Commands.add('loginAsStaff', () => {
  cy.login('staff@zbeauty.com', 'staff123');
});

Cypress.Commands.add('loginAsCustomer', () => {
  cy.login('customer@zbeauty.com', 'customer123');
});

// Navigation helpers
Cypress.Commands.add('navigateToServices', () => {
  cy.get('[data-testid="services-nav"]').click();
  cy.url().should('include', '/services');
});

Cypress.Commands.add('navigateToBooking', () => {
  cy.get('[data-testid="booking-nav"]').click();
  cy.url().should('include', '/booking');
});

Cypress.Commands.add('navigateToProfile', () => {
  cy.get('[data-testid="profile-nav"]').click();
  cy.url().should('include', '/profile');
});

// Form helpers
Cypress.Commands.add('fillContactForm', (data: {
  name: string;
  email: string;
  message: string;
}) => {
  cy.get('[data-testid="contact-name"]').type(data.name);
  cy.get('[data-testid="contact-email"]').type(data.email);
  cy.get('[data-testid="contact-message"]').type(data.message);
});

// Assertion helpers
Cypress.Commands.add('shouldBeVisible', (selector: string) => {
  cy.get(selector).should('be.visible');
});

Cypress.Commands.add('shouldContainText', (selector: string, text: string) => {
  cy.get(selector).should('contain.text', text);
});

Cypress.Commands.add('shouldHaveClass', (selector: string, className: string) => {
  cy.get(selector).should('have.class', className);
});

// Wait helpers
Cypress.Commands.add('waitForPageLoad', () => {
  cy.get('[data-testid="page-loader"]', { timeout: 10000 }).should('not.exist');
});

Cypress.Commands.add('waitForElement', (selector: string, timeout = 10000) => {
  cy.get(selector, { timeout }).should('exist');
});