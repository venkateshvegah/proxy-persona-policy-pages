"use client";

import { Suspense, useEffect, useState } from 'react';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import axios from 'axios';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { z } from 'zod';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { authHttp } from '@/lib/axios';
import type { ApiErrorResponse, AuthUser } from '@/types/api';

const signupSchema = z.object({
  displayName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
  }
  return fallback;
}

function SignupFormContent() {
  const { user, setUser, isReady } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const planParam = searchParams.get('plan');

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const nextDestination =
    planParam && planParam !== 'free'
      ? `/billing?plan=${encodeURIComponent(planParam)}`
      : '/welcome';

  useEffect(() => {
    if (isReady && user) {
      router.push(nextDestination);
    }
  }, [user, isReady, router, nextDestination]);

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const parsed = signupSchema.safeParse({
      displayName,
      email: email.trim(),
      password,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your input');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authHttp.post<{ user: AuthUser }>('/register', parsed.data);
      setUser(response.data.user);
      router.push(nextDestination);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Unable to create account'));
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) {
      setError('Google did not return an ID token.');
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const response = await authHttp.post<{ user: AuthUser }>('/google', {
        idToken: credentialResponse.credential,
        platform: 'web',
      });
      setUser(response.data.user);
      router.push(nextDestination);
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to sign up with Google'));
      setIsLoading(false);
    }
  };

  if (!isReady || (isReady && user)) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-white">Create account</h1>
          <p className="mt-2 text-sm text-zinc-400">
            {planParam && planParam !== 'free'
              ? `Create your account to continue with the ${planParam} plan.`
              : 'Start with 5 free talk minutes, then download the mobile app.'}
          </p>
        </div>

        {error ? (
          <div className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium text-zinc-300">
              Full Name
            </label>
            <input
              id="displayName"
              type="text"
              autoComplete="name"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-zinc-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-zinc-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-400 disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create account'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-800" />
          <span className="text-xs text-zinc-500">OR</span>
          <div className="h-px flex-1 bg-zinc-800" />
        </div>

        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setError('Google Sign-Up was unsuccessful or cancelled.')}
            theme="filled_black"
            size="large"
            shape="rectangular"
            text="signup_with"
          />
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="text-zinc-300 underline hover:text-white">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-zinc-300 underline hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-4 text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link
            href={planParam ? `/login?plan=${encodeURIComponent(planParam)}` : '/login'}
            className="font-medium text-sky-400 hover:text-sky-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
          </div>
        }
      >
        <SignupFormContent />
      </Suspense>
    </div>
  );
}
