import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteClient, safeReturnPath } from '../server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = safeReturnPath(request.nextUrl.searchParams.get('next'));
  const response = NextResponse.redirect(new URL(next, request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (!client || !code) return NextResponse.redirect(new URL('/login?error=enlace', request.url), 303);
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/login?error=enlace', request.url), 303);
  return response;
}
