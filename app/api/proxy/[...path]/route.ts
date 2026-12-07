import { NextRequest, NextResponse } from 'next/server';
import {
  clearAuthCookies,
  getAuthCookies,
  getBackendApiUrl,
  refreshTokensWithBackend,
  setAuthCookies,
} from '@/lib/server-auth';

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const joinedPath = path.join('/');
  const search = request.nextUrl.search;
  const targetUrl = `${getBackendApiUrl()}/${joinedPath}${search}`;

  const { accessToken, refreshToken } = await getAuthCookies();
  let currentAccessToken = accessToken;
  let refreshedTokens: { accessToken: string; refreshToken: string; expiresIn: number } | null = null;

  if (!currentAccessToken && refreshToken) {
    refreshedTokens = await refreshTokensWithBackend(refreshToken);
    if (refreshedTokens) {
      currentAccessToken = refreshedTokens.accessToken;
    }
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method.toUpperCase());
  const rawBody = hasBody ? await request.text() : undefined;

  const forwardRequest = async (token: string | null) => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(targetUrl, {
      method: request.method,
      headers,
      body: rawBody,
      cache: 'no-store',
    });
  };

  let backendRes = await forwardRequest(currentAccessToken);

  if (backendRes.status === 401 && refreshToken && !refreshedTokens) {
    refreshedTokens = await refreshTokensWithBackend(refreshToken);
    if (refreshedTokens) {
      currentAccessToken = refreshedTokens.accessToken;
      backendRes = await forwardRequest(currentAccessToken);
    }
  }

  const responseText = await backendRes.text();
  let parsedBody: unknown = null;
  try {
    parsedBody = responseText ? JSON.parse(responseText) : null;
  } catch {
    parsedBody = { message: responseText };
  }

  const response = NextResponse.json(parsedBody, { status: backendRes.status });

  if (refreshedTokens) {
    setAuthCookies(
      response,
      refreshedTokens.accessToken,
      refreshedTokens.refreshToken,
      refreshedTokens.expiresIn,
    );
  } else if (backendRes.status === 401) {
    clearAuthCookies(response);
  }

  return response;
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PATCH = handleProxy;
export const PUT = handleProxy;
export const DELETE = handleProxy;
