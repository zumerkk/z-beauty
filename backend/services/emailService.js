const nodemailer = require('nodemailer');
const moment = require('moment');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || process.env.SMTP_HOST,
    port: process.env.EMAIL_PORT || process.env.SMTP_PORT,
    secure: (process.env.EMAIL_PORT || process.env.SMTP_PORT) == 465, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER || process.env.SMTP_USER,
      pass: process.env.EMAIL_PASS || process.env.SMTP_PASS
    }
  });
};

// Email templates
const emailTemplates = {
  // Welcome email template
  welcome: (user) => ({
    subject: 'Welcome to Z-Beauty!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Z-Beauty!</h1>
        </div>
        <div style="padding: 40px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${user.firstName}!</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            Thank you for joining Z-Beauty! We're excited to have you as part of our community.
          </p>
          <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
            You can now book appointments, manage your profile, and enjoy our premium beauty services.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/login" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;">Get Started</a>
          </div>
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            If you have any questions, feel free to contact our support team.
          </p>
        </div>
        <div style="background: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © 2024 Z-Beauty. All rights reserved.
          </p>
        </div>
      </div>
    `
  }),

  // Email verification template
  emailVerification: (user, verificationToken) => ({
    subject: 'Verify Your Email Address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Email Verification</h1>
        </div>
        <div style="padding: 40px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${user.firstName}!</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            Please verify your email address to complete your registration.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/verify-email?token=${verificationToken}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;">Verify Email</a>
          </div>
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            If you didn't create an account, please ignore this email.
          </p>
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            This link will expire in 24 hours.
          </p>
        </div>
        <div style="background: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © 2024 Z-Beauty. All rights reserved.
          </p>
        </div>
      </div>
    `
  }),

  // Password reset template
  passwordReset: (user, resetToken) => ({
    subject: 'Reset Your Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Password Reset</h1>
        </div>
        <div style="padding: 40px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${user.firstName}!</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            You requested to reset your password. Click the button below to create a new password.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/reset-password?token=${resetToken}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;">Reset Password</a>
          </div>
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            If you didn't request this, please ignore this email.
          </p>
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            This link will expire in 1 hour.
          </p>
        </div>
        <div style="background: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © 2024 Z-Beauty. All rights reserved.
          </p>
        </div>
      </div>
    `
  }),

  // Appointment confirmation template
  appointmentConfirmation: (appointment) => ({
    subject: 'Appointment Confirmation',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Appointment Confirmed</h1>
        </div>
        <div style="padding: 40px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${appointment.customer.firstName}!</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
            Your appointment has been confirmed. Here are the details:
          </p>
          
          <div style="background: white; padding: 30px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #667eea;">
            <h3 style="color: #333; margin: 0 0 20px 0;">Appointment Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Service:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.service.name}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Date:</td>
                <td style="padding: 10px 0; color: #333;">${moment(appointment.date).format('MMMM Do, YYYY')}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Time:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.startTime} - ${appointment.endTime}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Staff:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.staff.firstName} ${appointment.staff.lastName}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Duration:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.duration} minutes</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Price:</td>
                <td style="padding: 10px 0; color: #333; font-weight: bold;">$${appointment.price}</td>
              </tr>
            </table>
          </div>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            Please arrive 10 minutes early for your appointment.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/appointments" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block; 
                      margin-right: 10px;">View Appointment</a>
          </div>
        </div>
        <div style="background: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © 2024 Z-Beauty. All rights reserved.
          </p>
        </div>
      </div>
    `
  }),

  // Appointment reminder template
  appointmentReminder: (appointment, reminderType) => {
    const timeText = reminderType === '24h' ? '24 hours' : reminderType === '1h' ? '1 hour' : '15 minutes';
    
    return {
      subject: `Appointment Reminder - ${timeText}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Appointment Reminder</h1>
          </div>
          <div style="padding: 40px; background: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${appointment.customer.firstName}!</h2>
            <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
              This is a reminder that you have an appointment in ${timeText}.
            </p>
            
            <div style="background: white; padding: 30px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin: 0 0 20px 0;">Appointment Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Service:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Date:</td>
                  <td style="padding: 10px 0; color: #333;">${moment(appointment.date).format('MMMM Do, YYYY')}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Time:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.startTime} - ${appointment.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Staff:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.staff.firstName} ${appointment.staff.lastName}</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
              Please arrive 10 minutes early for your appointment.
            </p>
          </div>
          <div style="background: #333; padding: 20px; text-align: center;">
            <p style="color: #999; margin: 0; font-size: 12px;">
              © 2024 Z-Beauty. All rights reserved.
            </p>
          </div>
        </div>
      `
    };
  },

  // Appointment cancellation template
  appointmentCancellation: (appointment, reason) => ({
    subject: 'Appointment Cancelled',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Appointment Cancelled</h1>
        </div>
        <div style="padding: 40px; background: #f8f9fa;">
          <h2 style="color: #333; margin-bottom: 20px;">Hello ${appointment.customer.firstName}!</h2>
          <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
            Your appointment has been cancelled.
          </p>
          
          <div style="background: white; padding: 30px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #dc3545;">
            <h3 style="color: #333; margin: 0 0 20px 0;">Cancelled Appointment</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Service:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.service.name}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Date:</td>
                <td style="padding: 10px 0; color: #333;">${moment(appointment.date).format('MMMM Do, YYYY')}</td>
              </tr>
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Time:</td>
                <td style="padding: 10px 0; color: #333;">${appointment.startTime} - ${appointment.endTime}</td>
              </tr>
              ${reason ? `
              <tr>
                <td style="padding: 10px 0; color: #666; font-weight: bold;">Reason:</td>
                <td style="padding: 10px 0; color: #333;">${reason}</td>
              </tr>
              ` : ''}
            </table>
          </div>
          
          <p style="color: #666; line-height: 1.6; margin-bottom: 20px;">
            We apologize for any inconvenience. You can book a new appointment anytime.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.CLIENT_URL}/book-appointment" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 5px; 
                      display: inline-block;">Book New Appointment</a>
          </div>
        </div>
        <div style="background: #333; padding: 20px; text-align: center;">
          <p style="color: #999; margin: 0; font-size: 12px;">
            © 2024 Z-Beauty. All rights reserved.
          </p>
        </div>
      </div>
    `
  }),

  // Staff notification template
  staffNotification: (staff, appointment, type) => {
    const subjects = {
      new_appointment: 'New Appointment Assigned',
      appointment_updated: 'Appointment Updated',
      appointment_cancelled: 'Appointment Cancelled'
    };

    return {
      subject: subjects[type] || 'Appointment Notification',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">${subjects[type]}</h1>
          </div>
          <div style="padding: 40px; background: #f8f9fa;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${staff.firstName}!</h2>
            <p style="color: #666; line-height: 1.6; margin-bottom: 30px;">
              ${type === 'new_appointment' ? 'You have a new appointment assigned to you.' : 
                type === 'appointment_updated' ? 'An appointment has been updated.' : 
                'An appointment has been cancelled.'}
            </p>
            
            <div style="background: white; padding: 30px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #667eea;">
              <h3 style="color: #333; margin: 0 0 20px 0;">Appointment Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Customer:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.customer.firstName} ${appointment.customer.lastName}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Service:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.service.name}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Date:</td>
                  <td style="padding: 10px 0; color: #333;">${moment(appointment.date).format('MMMM Do, YYYY')}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Time:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.startTime} - ${appointment.endTime}</td>
                </tr>
                <tr>
                  <td style="padding: 10px 0; color: #666; font-weight: bold;">Status:</td>
                  <td style="padding: 10px 0; color: #333;">${appointment.status}</td>
                </tr>
              </table>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.CLIENT_URL}/staff/appointments" 
                 style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                        color: white; 
                        padding: 15px 30px; 
                        text-decoration: none; 
                        border-radius: 5px; 
                        display: inline-block;">View Appointments</a>
            </div>
          </div>
          <div style="background: #333; padding: 20px; text-align: center;">
            <p style="color: #999; margin: 0; font-size: 12px;">
              © 2024 Z-Beauty. All rights reserved.
            </p>
          </div>
        </div>
      `
    };
  }
};

// Email service functions
const emailService = {
  // Send welcome email
  sendWelcomeEmail: async (user) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.welcome(user);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: user.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Welcome email sent to ${user.email}`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw error;
    }
  },

  // Send email verification
  sendEmailVerification: async (user, verificationToken) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.emailVerification(user, verificationToken);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: user.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Email verification sent to ${user.email}`);
    } catch (error) {
      console.error('Error sending email verification:', error);
      throw error;
    }
  },

  // Send password reset email
  sendPasswordResetEmail: async (user, resetToken) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.passwordReset(user, resetToken);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: user.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Password reset email sent to ${user.email}`);
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw error;
    }
  },

  // Send appointment confirmation
  sendAppointmentConfirmation: async (appointment) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.appointmentConfirmation(appointment);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: appointment.customer.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Appointment confirmation sent to ${appointment.customer.email}`);
    } catch (error) {
      console.error('Error sending appointment confirmation:', error);
      throw error;
    }
  },

  // Send appointment reminder
  sendAppointmentReminder: async (appointment, reminderType) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.appointmentReminder(appointment, reminderType);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: appointment.customer.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Appointment reminder (${reminderType}) sent to ${appointment.customer.email}`);
    } catch (error) {
      console.error('Error sending appointment reminder:', error);
      throw error;
    }
  },

  // Send appointment cancellation
  sendAppointmentCancellation: async (appointment, reason) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.appointmentCancellation(appointment, reason);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: appointment.customer.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Appointment cancellation sent to ${appointment.customer.email}`);
    } catch (error) {
      console.error('Error sending appointment cancellation:', error);
      throw error;
    }
  },

  // Send staff notification
  sendStaffNotification: async (staff, appointment, type) => {
    try {
      const transporter = createTransporter();
      const template = emailTemplates.staffNotification(staff, appointment, type);
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to: staff.email,
        subject: template.subject,
        html: template.html
      });
      
      console.log(`Staff notification (${type}) sent to ${staff.email}`);
    } catch (error) {
      console.error('Error sending staff notification:', error);
      throw error;
    }
  },

  // Send custom email
  sendCustomEmail: async (to, subject, html, text = null) => {
    try {
      const transporter = createTransporter();
      
      await transporter.sendMail({
        from: `"Z-Beauty" <${process.env.EMAIL_FROM}>`,
        to,
        subject,
        html,
        ...(text && { text })
      });
      
      console.log(`Custom email sent to ${to}`);
    } catch (error) {
      console.error('Error sending custom email:', error);
      throw error;
    }
  },

  // Test email configuration
  testEmailConfig: async () => {
    try {
      const transporter = createTransporter();
      await transporter.verify();
      console.log('Email configuration is valid');
      return true;
    } catch (error) {
      console.error('Email configuration error:', error);
      return false;
    }
  }
};

module.exports = emailService;