"use client";

import { Suspense, useEffect, useState } from 'react';
import axios from 'axios';
import { Check, Loader2, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import {
  useBillingData,
  useCustomInquiry,
  useManageSubscription,
  usePlans,
  useSubscribe,
} from '@/hooks/useBilling';
import type { ApiErrorResponse } from '@/types/api';

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
  }
  return fallback;
}

function BillingContent() {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const checkoutCanceled = searchParams.get('checkout') === 'canceled';
  const preselectedPlan = searchParams.get('plan');

  const { data: billingData, isLoading: isLoadingBilling } = useBillingData(Boolean(user));
  const { data: plans, isLoading: isLoadingPlans } = usePlans();
  const { mutate: subscribe, isPending: isSubscribing, error: subscribeError } = useSubscribe();
  const { mutate: manageSubscription, isPending: isManaging } = useManageSubscription();
  const {
    mutate: submitInquiry,
    isPending: isSubmittingInquiry,
    isSuccess: inquirySent,
    reset: resetInquiry,
  } = useCustomInquiry();

  const [selectedPlanCode, setSelectedPlanCode] = useState<string | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(preselectedPlan === 'custom');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && !user) {
      const target = preselectedPlan
        ? `/login?plan=${encodeURIComponent(preselectedPlan)}`
        : '/login';
      router.push(target);
    }
  }, [user, isReady, router, preselectedPlan]);

  const handleSubscribe = (planCode: string) => {
    setSelectedPlanCode(planCode);
    const redirectUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/welcome` : '/welcome';
    subscribe({ planCode, redirectUrl });
  };

  const handleManage = () => {
    const redirectUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/billing` : '/billing';
    manageSubscription({ redirectUrl });
  };

  const handleInquirySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInquiryError(null);
    if (!company.trim() || !message.trim()) {
      setInquiryError('Please provide both your company name and inquiry details.');
      return;
    }
    submitInquiry(
      { company: company.trim(), message: message.trim() },
      {
        onError: (err) => {
          setInquiryError(extractErrorMessage(err, 'Failed to submit inquiry'));
        },
      },
    );
  };

  if (!isReady || !user || isLoadingBilling || isLoadingPlans) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
      </div>
    );
  }

  const hasActiveSub = Boolean(billingData?.plan?.isActive);
  const subscribeErrorMsg = subscribeError
    ? extractErrorMessage(subscribeError, 'Unable to start checkout')
    : null;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Billing & Plans
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Manage your USD subscription, available credits, and invoices.
        </p>
      </div>

      {checkoutCanceled ? (
        <div className="mb-6 rounded-md border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          Checkout was canceled. No charges were made.
        </div>
      ) : null}

      {subscribeErrorMsg ? (
        <div className="mb-6 rounded-md border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {subscribeErrorMsg}
        </div>
      ) : null}

      {/* Current Plan & Credits */}
      <section className="mb-10 rounded-lg border border-zinc-800 bg-zinc-900 p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="text-xs uppercase tracking-wider text-zinc-400">Current Plan</div>
            <div className="mt-1 flex items-center gap-3">
              <h2 className="text-xl font-medium text-white">
                {billingData?.plan?.name ?? 'Free Tier'}
              </h2>
              {hasActiveSub ? (
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-400">
                  {billingData?.plan.cancelAtPeriodEnd ? 'Cancels at period end' : 'Active'}
                </span>
              ) : (
                <span className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-300">
                  Free Tier
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-zinc-400">
              Available balance:{' '}
              <span className="font-medium text-white">
                {billingData?.availableCredits ?? user.availableCredits} mins
              </span>{' '}
              <span className="text-zinc-500">
                ({billingData?.availableCredits ?? user.availableCredits} credits · 1 credit = 1 min)
              </span>
              {hasActiveSub && billingData?.plan?.renewsOn ? (
                <span className="ml-4">
                  {billingData.plan.cancelAtPeriodEnd ? 'Expires on' : 'Renews on'}{' '}
                  {billingData.plan.renewsOn}
                </span>
              ) : null}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveSub ? (
              <button
                type="button"
                onClick={handleManage}
                disabled={isManaging}
                className="inline-flex items-center justify-center rounded-md border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-60"
              >
                {isManaging ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Manage Subscription
              </button>
            ) : null}
          </div>
        </div>

        {hasActiveSub ? (
          <p className="mt-4 border-t border-zinc-800 pt-3 text-xs text-zinc-400">
            Plan switching is disabled while your current subscription is active. You can subscribe
            to a different plan once your current billing period expires.
          </p>
        ) : null}
      </section>

      {/* Available Plans */}
      <h2 className="mb-4 text-lg font-medium text-white">Available Plans</h2>
      <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {plans?.map((plan) => {
          const isCurrentPlan = hasActiveSub && billingData?.plan?.code === plan.code;
          const isHighlighted = preselectedPlan === plan.code;
          const isBlockedByActiveSub = hasActiveSub && plan.type !== 'custom';

          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-lg border p-6 ${
                isHighlighted
                  ? 'border-sky-500/60 bg-zinc-900'
                  : 'border-zinc-800 bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-white">{plan.name}</h3>
                {isCurrentPlan ? (
                  <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-400">
                    Current
                  </span>
                ) : null}
              </div>

              <p className="mt-1.5 text-sm text-zinc-400">{plan.description}</p>

              <div className="my-5">
                {plan.type === 'custom' ? (
                  <span className="text-2xl font-semibold text-white">Custom</span>
                ) : (
                  <>
                    <span className="text-3xl font-semibold text-white">
                      ${(plan.priceCents / 100).toFixed(plan.priceCents % 100 === 0 ? 0 : 2)}
                    </span>
                    <span className="ml-1.5 text-xs text-zinc-400">USD / month</span>
                  </>
                )}
              </div>

              <ul className="mb-6 flex-1 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    {plan.type === 'custom'
                      ? `${plan.creditsGranted}+ mins live video calling`
                      : `${plan.creditsGranted} mins live video calling / month`}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Unlimited calls (up to minute balance)</span>
                </li>
                {plan.features?.max_avatars !== undefined ? (
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 shrink-0 text-sky-400" />
                    <span>
                      {plan.features.max_avatars === -1
                        ? 'Unlimited custom AI characters'
                        : `Up to ${plan.features.max_avatars} custom AI characters`}
                    </span>
                  </li>
                ) : null}
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>
                    {plan.features?.voice_clone_enabled
                      ? 'Custom voice cloning included'
                      : 'Preset voices included'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-sky-400" />
                  <span>Long-term conversation memory</span>
                </li>
              </ul>

              {plan.type === 'custom' ? (
                <button
                  type="button"
                  onClick={() => {
                    resetInquiry();
                    setInquiryError(null);
                    setInquiryOpen(true);
                  }}
                  className="w-full rounded-md border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700"
                >
                  Contact Us
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubscribe(plan.code)}
                  disabled={isSubscribing || isBlockedByActiveSub}
                  className={`flex w-full items-center justify-center rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                    isBlockedByActiveSub
                      ? 'cursor-not-allowed border border-zinc-800 bg-zinc-800/60 text-zinc-500'
                      : 'bg-white text-zinc-950 hover:bg-zinc-200'
                  }`}
                >
                  {isSubscribing && selectedPlanCode === plan.code ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isCurrentPlan ? (
                    'Current Plan'
                  ) : isBlockedByActiveSub ? (
                    'Available After Expiry'
                  ) : (
                    'Subscribe'
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Transaction History */}
      {billingData?.transactions && billingData.transactions.length > 0 ? (
        <section>
          <h2 className="mb-4 text-lg font-medium text-white">Transaction History</h2>
          <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            <table className="min-w-full divide-y divide-zinc-800">
              <thead className="bg-zinc-900/60">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Description
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Amount
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {billingData.transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="whitespace-nowrap px-5 py-3.5 text-sm text-zinc-300">
                      {tx.dateLabel}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-sm font-medium text-white">
                      {tx.title}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-sm text-zinc-300">
                      {tx.amountLabel}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                          tx.status === 'success'
                            ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400'
                            : tx.status === 'pending'
                            ? 'border-amber-500/25 bg-amber-500/10 text-amber-400'
                            : 'border-red-500/25 bg-red-500/10 text-red-400'
                        }`}
                      >
                        {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Custom Plan Inquiry Modal */}
      {inquiryOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900 p-6 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-medium text-white">Enterprise & Custom Plan</h3>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {inquirySent ? (
              <div className="space-y-4">
                <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  Your inquiry has been submitted. Our team will reach out to {user.email} shortly.
                </div>
                <button
                  type="button"
                  onClick={() => setInquiryOpen(false)}
                  className="w-full rounded-md bg-white px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-200"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-4">
                {inquiryError ? (
                  <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                    {inquiryError}
                  </div>
                ) : null}

                <div>
                  <label htmlFor="company" className="mb-1.5 block text-sm font-medium text-zinc-300">
                    Company / Organization
                  </label>
                  <input
                    id="company"
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Corp"
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-zinc-300">
                    Requirements
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your team size, expected call volume, or custom integrations..."
                    className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(false)}
                    className="rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingInquiry}
                    className="inline-flex items-center rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-400 disabled:opacity-60"
                  >
                    {isSubmittingInquiry ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Submit Inquiry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default function BillingPage() {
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
        <BillingContent />
      </Suspense>
    </div>
  );
}
