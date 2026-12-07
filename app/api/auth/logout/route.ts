import { NextResponse } from 'next/server';
import {
  clearAuthCookies,
  getAuthCookies,
  getBackendApiUrl,
} from '@/lib/server-auth';

export async function POST() {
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
