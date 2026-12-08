import { NextRequest, NextResponse } from 'next/server';
import { getBackendApiUrl, setAuthCookies, verifySameOrigin } from '@/lib/server-auth';
import type { AuthResponsePayload } from '@/types/api';

export async function POST(request: NextRequest) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;
  try {
    const body = (await request.json()) as { idToken: string; platform?: string };
    const backendRes = await fetch(`${getBackendApiUrl()}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: body.idToken, platform: body.platform ?? 'web' }),
      cache: 'no-store',
    });

    const data = await backendRes.json();
    if (!backendRes.ok) {
      return NextResponse.json(data, { status: backendRes.status });
    }

    const authPayload = data as AuthResponsePayload;
    const response = NextResponse.json({ user: authPayload.user });
    setAuthCookies(
      response,
      authPayload.accessToken,
      authPayload.refreshToken,
      authPayload.expiresIn,
    );
    return response;
  } catch {
    return NextResponse.json({ message: 'Google sign-in failed' }, { status: 500 });
  }
}
