import { createServerClient } from '@supabase/ssr';
import { type User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { type NextRequest, NextResponse } from 'next/server';

export type AuthUser = {
  userId: string;
  displayName: string;
  email: string;
  fullName: string | null;
};

type SupabaseConfig = { url: string; publishableKey: string };

export async function getAuthUser(request?: NextRequest, response?: NextResponse): Promise<AuthUser | null> {
  const client = request ? createSupabaseRouteClient(request, response) : await createSupabaseServerClient();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error || !data.user?.email) return null;
  return serializeUser(data.user);
}

export async function requireAuthUser(returnTo: string): Promise<AuthUser> {
  const user = await getAuthUser();
  if (user) return user;
  redirect(loginPath(returnTo));
}

export function loginPath(returnTo = '/') {
  return `/login?return_to=${encodeURIComponent(safeReturnPath(returnTo))}`;
}

export function logoutPath(returnTo = '/') {
  return `/auth/logout?return_to=${encodeURIComponent(safeReturnPath(returnTo))}`;
}

export function safeReturnPath(value: string | null | undefined): string {
  if (!value?.startsWith('/') || value.startsWith('//')) return '/';
  try {
    const url = new URL(value, 'https://himnodia.local');
    if (url.origin !== 'https://himnodia.local') return '/';
    if (url.pathname.startsWith('/auth/') || url.pathname === '/login') return '/';
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/';
  }
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

export function appUrl(request: Request, path: string): URL {
  const configuredSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configuredSite) {
    try {
      const site = new URL(configuredSite);
      if (site.protocol === 'https:' || site.hostname === 'localhost' || site.hostname === '127.0.0.1') {
        return new URL(path, site.origin);
      }
    } catch {
      // La configuración inválida se ignora y se conserva el origen de la solicitud.
    }
  }
  return new URL(path, request.url);
}

export async function createSupabaseServerClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  const cookieStore = await cookies();
  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: values => {
        try {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Los componentes del servidor pueden leer cookies, pero no siempre renovarlas.
        }
      },
    },
  });
}

export function createSupabaseRouteClient(request: NextRequest, response?: NextResponse) {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: values => {
        if (response) {
          values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        }
      },
    },
  });
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
  } catch {
    return null;
  }
  return { url, publishableKey };
}

function serializeUser(user: User): AuthUser {
  const fullName = cleanName(user.user_metadata?.full_name ?? user.user_metadata?.name);
  const email = user.email!;
  return {
    userId: user.id,
    email,
    fullName,
    displayName: fullName ?? email.split('@')[0] ?? email,
  };
}

function cleanName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const result = value.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 160);
  return result || null;
}
