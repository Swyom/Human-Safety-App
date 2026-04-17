import { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID } from '@env';
import base64 from 'base-64';

/**
 * Sends a verification code to a phone number using Twilio Verify
 * @param {string} phoneNumber - The phone number in E.164 format (e.g., +918018072417)
 * @returns {Promise<boolean>}
 */
export const sendVerificationToken = async (phoneNumber) => {
  try {
    const url = `https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/Verifications`;
    
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_VERIFY_SERVICE_SID) {
      console.error('❌ CRITICAL: Twilio environment variables are missing!');
      throw new Error('Twilio configuration error. Please check your .env file.');
    }

    // Twilio using Basic Auth: Username is SID, Password is AuthToken
    const authHeader = 'Basic ' + base64.encode(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`);
    
    const params = new URLSearchParams();
    params.append('To', phoneNumber);
    params.append('Channel', 'sms');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Twilio Send Error:', data);
      throw new Error(data.message || 'Failed to send verification code');
    }

    console.log('Twilio OTP Sent successfully:', data.sid);
    return true;
  } catch (error) {
    console.error('Twilio Send Token Error:', error);
    throw error;
  }
};

/**
 * Verifies a token for a phone number using Twilio Verify
 * @param {string} phoneNumber - The phone number in E.164 format
 * @param {string} code - The 6-digit verification code
 * @returns {Promise<boolean>}
 */
export const verifyToken = async (phoneNumber, code) => {
  try {
    const url = `https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`;
    
    const authHeader = 'Basic ' + base64.encode(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`);
    
    const params = new URLSearchParams();
    params.append('To', phoneNumber);
    params.append('Code', code);

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Twilio Verify Error:', data);
      throw new Error(data.message || 'Failed to verify code');
    }

    if (data.status === 'approved') {
      console.log('Twilio Verification successful!');
      return true;
    } else {
      console.log('Twilio Verification failed status:', data.status);
      return false;
    }
  } catch (error) {
    console.error('Twilio Verify Token Error:', error);
    throw error;
  }
};
