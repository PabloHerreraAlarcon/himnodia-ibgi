import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteClient, safeReturnPath } from '../server';

export async function GET(request: NextRequest) {
  const returnTo = safeReturnPath(request.nextUrl.searchParams.get('return_to'));
  const response = NextResponse.redirect(new URL(returnTo, request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (client) await client.auth.signOut();
  return response;
}
