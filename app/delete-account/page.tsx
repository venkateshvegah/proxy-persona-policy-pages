"use client";

import { useState } from 'react';
import axios from 'axios';
import { Loader2, Mail, ShieldCheck, Trash2, UserX } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { axiosInstance } from '@/lib/axios';
import type { ApiErrorResponse } from '@/types/api';

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
  }
  return fallback;
}

export default function DeleteAccount() {
  const { user, logout, isReady } = useAuth();
  const router = useRouter();

  const [confirmation, setConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelfDelete = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    if (confirmation.trim().toUpperCase() !== 'DELETE') {
      setError('Please type DELETE to confirm account deletion.');
      return;
    }

    setIsDeleting(true);
    try {
      await axiosInstance.delete('/auth/me');
      await logout();
      router.push('/login?deleted=1');
    } catch (err: unknown) {
      setError(extractErrorMessage(err, 'Failed to delete account'));
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-zinc-100">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-sky-400">
            <ShieldCheck className="h-4 w-4" />
            Proxy Personas Support
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Account Deletion
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Manage account deletion, subscription cancellation, and our 60-day retention policy.
          </p>
        </div>

        {/* Authenticated Self-Service Deletion (L1) */}
        {isReady && user ? (
          <section className="mb-10 rounded-lg border border-red-500/30 bg-zinc-900 p-6">
            <h2 className="text-lg font-medium text-white">
              Delete Your Account ({user.email})
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Deleting your account immediately cancels any active Stripe subscription and revokes
              all sessions. Your data is retained in a deactivated state for{' '}
              <span className="font-medium text-zinc-200">60 days</span> in case you contact
              support to restore it, after which it is permanently purged.
            </p>

            {error ? (
              <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            ) : null}

            <form onSubmit={handleSelfDelete} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="confirm-delete"
                  className="mb-1.5 block text-xs font-medium text-zinc-300"
                >
                  Type <span className="font-mono text-red-400">DELETE</span> to confirm
                </label>
                <input
                  id="confirm-delete"
                  type="text"
                  required
                  value={confirmation}
                  onChange={(e) => setConfirmation(e.target.value)}
                  placeholder="DELETE"
                  className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-white placeholder-zinc-500 focus:border-red-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isDeleting}
                className="inline-flex items-center justify-center rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-60"
              >
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Delete Account
              </button>
            </form>
          </section>
        ) : null}

        <div className="space-y-8">
          <section className="flex gap-4 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sky-500/10">
              <UserX className="h-5 w-5 text-sky-400" />
            </div>
            <div className="space-y-2 text-sm text-zinc-400">
              <h2 className="text-base font-medium text-white">
                How to Delete Your Account (In-App or Web)
              </h2>
              <p>
                You can delete your account directly above when signed in on the web, or inside
                the Proxy Personas mobile app under{' '}
                <span className="text-zinc-200">Settings → Delete Account</span>.
              </p>
              <p className="border-l-2 border-sky-500/40 pl-3 text-xs text-zinc-400">
                Active Stripe subscriptions are canceled immediately. Account data is kept in a
                deactivated state for 60 days for recovery, then permanently purged.
              </p>
            </div>
          </section>

          <section className="flex gap-4 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sky-500/10">
              <Mail className="h-5 w-5 text-sky-400" />
            </div>
            <div className="space-y-3 text-sm text-zinc-400">
              <h2 className="text-base font-medium text-white">Email Deletion Request</h2>
              <p>
                If you cannot sign in, email{' '}
                <a href="mailto:Support@vegah.com" className="text-sky-400 hover:underline">
                  Support@vegah.com
                </a>{' '}
                from the address associated with your account with subject{' '}
                <span className="text-zinc-200">Account Deletion Request</span>.
              </p>
            </div>
          </section>

          <section className="flex gap-4 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sky-500/10">
              <Trash2 className="h-5 w-5 text-sky-400" />
            </div>
            <div className="space-y-2 text-sm text-zinc-400">
              <h2 className="text-base font-medium text-white">What Data is Deleted?</h2>
              <ul className="list-disc space-y-1 pl-5">
                <li>Profile information (name, email, profile picture)</li>
                <li>Custom AI characters and configurations</li>
                <li>Call history, transcripts, and voice samples</li>
                <li>Authentication tokens and active subscriptions</li>
              </ul>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
        <Link href="/" className="hover:text-zinc-300">
          Back to Home
        </Link>
        <span className="mx-2">·</span>
        <span>© {new Date().getFullYear()} Proxy Personas. All rights reserved.</span>
      </footer>
    </div>
  );
}
