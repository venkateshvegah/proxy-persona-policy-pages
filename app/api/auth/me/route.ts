import { NextResponse } from 'next/server';
import {
  clearAuthCookies,
  getAuthCookies,
  getBackendApiUrl,
  refreshTokensWithBackend,
  setAuthCookies,
} from '@/lib/server-auth';
import type { AuthUser } from '@/types/api';

export async function GET() {
  const { accessToken, refreshToken } = await getAuthCookies();

  if (!accessToken && !refreshToken) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  let currentAccessToken = accessToken;
  let refreshedTokens: { accessToken: string; refreshToken: string; expiresIn: number } | null = null;

  if (!currentAccessToken && refreshToken) {
    refreshedTokens = await refreshTokensWithBackend(refreshToken);
    if (!refreshedTokens) {
      const res = NextResponse.json({ user: null }, { status: 401 });
      clearAuthCookies(res);
      return res;
    }
    currentAccessToken = refreshedTokens.accessToken;
  }

  let backendRes = await fetch(`${getBackendApiUrl()}/auth/me`, {
    headers: { Authorization: `Bearer ${currentAccessToken}` },
    cache: 'no-store',
  });

  if (backendRes.status === 401 && refreshToken && !refreshedTokens) {
    refreshedTokens = await refreshTokensWithBackend(refreshToken);
    if (refreshedTokens) {
      currentAccessToken = refreshedTokens.accessToken;
      backendRes = await fetch(`${getBackendApiUrl()}/auth/me`, {
        headers: { Authorization: `Bearer ${currentAccessToken}` },
        cache: 'no-store',
      });
    }
  }

  if (!backendRes.ok) {
    const res = NextResponse.json({ user: null }, { status: backendRes.status });
    if (backendRes.status === 401) {
      clearAuthCookies(res);
    }
    return res;
  }

  const user = (await backendRes.json()) as AuthUser;
  const response = NextResponse.json({ user });
  if (refreshedTokens) {
    setAuthCookies(
      response,
      refreshedTokens.accessToken,
      refreshedTokens.refreshToken,
      refreshedTokens.expiresIn,
    );
  }
  return response;
}
