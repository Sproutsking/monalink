// ============================================================================
// EMAILJS CONFIGURATION
// ============================================================================

import emailjs from '@emailjs/browser';

// 🔑 Get these from emailjs.com dashboard
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

// Initialize EmailJS
emailjs.init(EMAILJS_PUBLIC_KEY);

// Send welcome email
export const sendWelcomeEmail = async (userEmail, userName) => {
  try {
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: userEmail,
        to_name: userName,
        from_name: 'MonadSocial Team',
        message: 'Welcome to MonadSocial! We\'re excited to have you join our community.',
      }
    );
    return { success: true, response };
  } catch (error) {
    console.error('EmailJS Error:', error);
    return { success: false, error };
  }
};