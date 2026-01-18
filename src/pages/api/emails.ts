/**
 * API Route: /api/emails
 * Returns OTP emails for a given email address
 */

import type { APIRoute } from 'astro';

export const prerender = false;

// Mock data for development - in production, this connects to D1 database
const mockEmails = [
  {
    id: 1,
    to_email: 'test@yejufav.tech',
    from_email: 'noreply@canva.com',
    subject: 'Your Canva verification code',
    body_preview: 'Your verification code is 123456',
    otp_code: '123456',
    email_type: 'otp',
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    to_email: 'test@yejufav.tech',
    from_email: 'security@canva.com',
    subject: 'New login detected',
    body_preview: 'We detected a new login to your account',
    otp_code: null,
    email_type: 'login_alert',
    created_at: new Date(Date.now() - 300000).toISOString(),
  },
];

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const email = url.searchParams.get('email');

  // CORS headers
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  if (!email) {
    return new Response(
      JSON.stringify({ error: 'Email parameter is required' }),
      { status: 400, headers }
    );
  }

  // Validate email format
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) {
    return new Response(
      JSON.stringify({ error: 'Invalid email format' }),
      { status: 400, headers }
    );
  }

  // In development, return mock data if email matches pattern
  // In production, this would query the D1 database
  const filteredEmails = mockEmails.filter(
    (e) => e.to_email.toLowerCase() === email.toLowerCase()
  );

  // For demo: if any email is entered, return sample data
  const responseEmails = filteredEmails.length > 0 ? filteredEmails : [];

  return new Response(
    JSON.stringify({
      emails: responseEmails,
      count: responseEmails.length,
    }),
    { status: 200, headers }
  );
};

export const OPTIONS: APIRoute = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
};
