import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { RefreshResponsePayload } from '@/types/api';

export const ACCESS_COOKIE_NAME = 'pp_access_token';
export const REFRESH_COOKIE_NAME = 'pp_refresh_token';

export function getBackendApiUrl(): string {
  const raw =
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:3000/api';
  return raw.replace(/\/+$/, '');
}

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string,
  accessExpiresInSeconds = 900,
): void {
  const isProd = process.env.NODE_ENV === 'production';

  response.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: accessExpiresInSeconds,
  });

  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.delete(ACCESS_COOKIE_NAME);
  response.cookies.delete(REFRESH_COOKIE_NAME);
}

export async function refreshTokensWithBackend(
  refreshToken: string,
): Promise<RefreshResponsePayload | null> {
  try {
    const res = await fetch(`${getBackendApiUrl()}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    });

    if (!res.ok) {
      return null;
    }

    return (await res.json()) as RefreshResponsePayload;
  } catch {
    return null;
  }
}

export async function getAuthCookies(): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const store = await cookies();
  return {
    accessToken: store.get(ACCESS_COOKIE_NAME)?.value ?? null,
    refreshToken: store.get(REFRESH_COOKIE_NAME)?.value ?? null,
  };
}

/**
 * Enforce same-origin CSRF protection on state-changing BFF requests.
 */
export function verifySameOrigin(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return null;
  }

  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite.toLowerCase() === 'cross-site') {
    return NextResponse.json({ message: 'Cross-site request blocked' }, { status: 403 });
  }

  const origin = request.headers.get('origin');
  if (origin) {
    const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const forwardedProto = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '');
    const expectedOrigin = forwardedHost
      ? `${forwardedProto}://${forwardedHost}`
      : request.nextUrl.origin;

    const allowed = new Set<string>([
      expectedOrigin,
      request.nextUrl.origin,
      'https://proxy-personas.vercel.app',
      'https://proxypersonas.com',
      'https://www.proxypersonas.com',
    ]);

    if (!allowed.has(origin)) {
      return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 });
    }
  }

  return null;
}
