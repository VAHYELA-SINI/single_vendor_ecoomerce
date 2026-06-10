import crypto from 'crypto';

const PAYSTACK_API = 'https://api.paystack.co';

export const initializeTransaction = async (email, amount, metadata = {}) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || secretKey.startsWith('sk_test')) {
    // If it's the mock test key, return a mock response for offline development
    console.log(`[MOCK PAYSTACK] Initializing transaction for ${email}, amount: ${amount}`);
    const mockRef = `ref-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    return {
      success: true,
      data: {
        authorization_url: `${process.env.CLIENT_URL}/payment-success?reference=${mockRef}`,
        access_code: `mock-access-code-${Date.now()}`,
        reference: mockRef
      }
    };
  }

  try {
    const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100), // Paystack requires amount in kobo/cents
        metadata,
        callback_url: `${process.env.CLIENT_URL}/payment-success`
      })
    });

    const body = await response.json();
    if (!response.ok || !body.status) {
      throw new Error(body.message || 'Failed to initialize Paystack transaction');
    }

    return {
      success: true,
      data: body.data
    };
  } catch (error) {
    console.error('Paystack initialization error:', error.message);
    return { success: false, error: error.message };
  }
};

export const verifyTransaction = async (reference) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || secretKey.startsWith('sk_test') || reference.startsWith('ref-')) {
    // Return mock successful verification for development references
    console.log(`[MOCK PAYSTACK] Verifying transaction reference: ${reference}`);
    return {
      success: true,
      data: {
        status: 'success',
        reference,
        amount: 500000, // 5000 Naira in kobo
        gateway_response: 'Successful',
        transaction_date: new Date().toISOString()
      }
    };
  }

  try {
    const response = await fetch(`${PAYSTACK_API}/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`
      }
    });

    const body = await response.json();
    if (!response.ok || !body.status) {
      throw new Error(body.message || 'Failed to verify Paystack transaction');
    }

    return {
      success: true,
      data: body.data
    };
  } catch (error) {
    console.error('Paystack verification error:', error.message);
    return { success: false, error: error.message };
  }
};

export const verifyWebhookSignature = (signature, payload) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) return false;
  
  const hash = crypto
    .createHmac('sha512', secretKey)
    .update(JSON.stringify(payload))
    .digest('hex');
    
  return hash === signature;
};
