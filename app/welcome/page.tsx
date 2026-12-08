"use client";

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, Smartphone } from 'lucide-react';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { useCheckoutStatus } from '@/hooks/useBilling';

function WelcomeContent() {
  const { user, isReady, refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { data: checkoutStatus, isLoading: isVerifying } = useCheckoutStatus(
    user && sessionId ? sessionId : null,
  );

  useEffect(() => {
    if (isReady && !user) {
      router.push('/login');
    }
  }, [isReady, user, router]);

  useEffect(() => {
    if (checkoutStatus?.status === 'active') {
      void refreshUser();
    }
  }, [checkoutStatus?.status, refreshUser]);

  if (!isReady || !user) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
      </div>
    );
  }

  const iosUrl = process.env.NEXT_PUBLIC_IOS_APP_URL || '';
  const androidUrl = process.env.NEXT_PUBLIC_ANDROID_APP_URL || '';
  const isWaitingForStripe = Boolean(sessionId && (isVerifying || checkoutStatus?.status === 'pending'));

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-12">
      <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-8">
        <div className="mb-6 flex items-center gap-3">
          {isWaitingForStripe ? (
            <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
          ) : (
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          )}
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            {isWaitingForStripe
              ? 'Confirming your subscription...'
              : sessionId
              ? 'Subscription Active'
              : 'Your Account is Ready'}
          </h1>
        </div>

        <p className="text-sm leading-relaxed text-zinc-300">
          {sessionId
            ? isWaitingForStripe
              ? 'We are finalizing your Stripe payment and crediting your account. This usually takes a few seconds.'
              : `Thank you for subscribing to ${checkoutStatus?.planName ?? 'your plan'}. Your credits are ready to use.`
            : 'You have 5 free talk minutes ready. Download the Proxy Personas mobile app to create your character and start calling.'}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 rounded-md border border-zinc-800 bg-zinc-950 p-4 sm:grid-cols-2">
          <div>
            <div className="text-xs text-zinc-400">Sign-in Account</div>
            <div className="mt-1 text-sm font-medium text-white">{user.email}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-400">Available Talk Time</div>
            <div className="mt-1 text-sm font-medium text-white">
              {checkoutStatus?.availableCredits ?? user.availableCredits} mins ({checkoutStatus?.availableCredits ?? user.availableCredits} credits)
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-zinc-800 pt-6">
          <div className="flex items-center gap-2 text-base font-medium text-white">
            <Smartphone className="h-4 w-4 text-sky-400" />
            <span>Next Step: Download the Mobile App</span>
          </div>
          <p className="mt-2 text-sm text-zinc-400">
            Install Proxy Personas on your phone and sign in with{' '}
            <span className="font-medium text-zinc-200">{user.email}</span> to start using your
            credits.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {iosUrl ? (
              <a
                href={iosUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-200"
              >
                Download for iOS
              </a>
            ) : (
              <span className="rounded-md border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-500">
                iOS App Store — Coming Soon
              </span>
            )}

            {androidUrl ? (
              <a
                href={androidUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-zinc-700 bg-zinc-800 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
              >
                Download for Android
              </a>
            ) : (
              <span className="rounded-md border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-500">
                Google Play Store — Coming Soon
              </span>
            )}
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-zinc-800 pt-5 text-sm">
          <Link href="/billing" className="text-sky-400 hover:text-sky-300">
            Manage billing & plans
          </Link>
          <Link href="/" className="text-zinc-400 hover:text-white">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function WelcomePage() {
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
        <WelcomeContent />
      </Suspense>
    </div>
  );
}
