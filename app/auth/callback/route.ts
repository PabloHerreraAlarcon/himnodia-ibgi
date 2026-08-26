import { type NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createSupabaseRouteClient, safeReturnPath } from '../server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const tokenHash = request.nextUrl.searchParams.get('token_hash') ?? request.nextUrl.searchParams.get('token');
  const tokenType = request.nextUrl.searchParams.get('type');
  const next = safeReturnPath(request.nextUrl.searchParams.get('next'));
  const response = NextResponse.redirect(new URL(next, request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (!client || (!code && !tokenHash)) return NextResponse.redirect(new URL('/login?error=enlace', request.url), 303);
  const result = code
    ? await client.auth.exchangeCodeForSession(code)
    : await client.auth.verifyOtp({ token_hash: tokenHash!, type: (tokenType === 'signup' || tokenType === 'invite' || tokenType === 'recovery' || tokenType === 'email' || tokenType === 'magiclink' ? tokenType : 'email') as EmailOtpType });
  const { error } = result;
  if (error) return NextResponse.redirect(new URL('/login?error=enlace', request.url), 303);
  return response;
}
