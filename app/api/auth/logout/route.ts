import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookies,
  getAuthCookies,
  getBackendApiUrl,
  verifySameOrigin,
} from '@/lib/server-auth';

export async function POST(request: NextRequest) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;
  const { accessToken, refreshToken } = await getAuthCookies();

  if (accessToken && refreshToken) {
    try {
      await fetch(`${getBackendApiUrl()}/auth/logout`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      });
    } catch {
      // Best-effort backend revocation; always clear cookies locally
    }
  }

  const response = NextResponse.json({ ok: true });
  clearAuthCookies(response);
  return response;
}
