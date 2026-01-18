/**
 * API Route: /api/domains
 * Returns available email domains
 */

import type { APIRoute } from 'astro';

export const prerender = false;

// Available domains
const domains = ['yejufav.tech'];

export const GET: APIRoute = async () => {
  return new Response(
    JSON.stringify({
      domains: domains,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    }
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
