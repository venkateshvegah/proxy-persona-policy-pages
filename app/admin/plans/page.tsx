"use client";

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useAuth } from '@/components/AuthProvider';
import { Navbar } from '@/components/Navbar';
import { axiosInstance } from '@/lib/axios';
import type { AdminInquiry, ApiErrorResponse, Plan } from '@/types/api';

interface PlanDraft {
  name: string;
  description: string;
  priceCents: number;
  creditsGranted: number;
  stripePriceId: string;
  isActive: boolean;
}

function extractErrorMessage(err: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(err)) {
    const msg = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(', ');
    if (typeof msg === 'string') return msg;
  }
  return fallback;
}

export default function AdminPlansPage() {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isReady && !user) {
      router.push('/login');
    }
  }, [isReady, user, router]);

  const { data: plans, isLoading: isLoadingPlans } = useQuery({
    queryKey: ['adminPlans'],
    enabled: Boolean(isAdmin),
    queryFn: async (): Promise<Plan[]> => {
      const res = await axiosInstance.get<Plan[]>('/admin/plans');
      return res.data;
    },
  });

  const { data: inquiries } = useQuery({
    queryKey: ['adminInquiries'],
    enabled: Boolean(isAdmin),
    queryFn: async (): Promise<AdminInquiry[]> => {
      const res = await axiosInstance.get<AdminInquiry[]>('/admin/inquiries');
      return res.data;
    },
  });

  const [drafts, setDrafts] = useState<Record<string, PlanDraft>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const getDraft = (plan: Plan): PlanDraft => {
    return (
      drafts[plan.id] ?? {
        name: plan.name,
        description: plan.description ?? '',
        priceCents: plan.priceCents,
        creditsGranted: plan.creditsGranted,
        stripePriceId: plan.stripePriceId ?? '',
        isActive: plan.isActive,
      }
    );
  };

  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, draft }: { id: string; draft: PlanDraft }) => {
      const res = await axiosInstance.patch<Plan>(`/admin/plans/${id}`, {
        name: draft.name,
        description: draft.description,
        priceCents: Number(draft.priceCents),
        creditsGranted: Number(draft.creditsGranted),
        stripePriceId: draft.stripePriceId.trim(),
        isActive: draft.isActive,
      });
      return res.data;
    },
    onSuccess: (updated) => {
      setFeedback({
        type: 'success',
        text: `Saved "${updated.name}" (${updated.code}).`,
      });
      void queryClient.invalidateQueries({ queryKey: ['adminPlans'] });
      void queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (err) => {
      setFeedback({
        type: 'error',
        text: extractErrorMessage(err, 'Failed to update plan'),
      });
    },
  });

  const updateDraft = <K extends keyof PlanDraft>(
    plan: Plan,
    key: K,
    value: PlanDraft[K],
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [plan.id]: {
        ...getDraft(plan),
        [key]: value,
      },
    }));
  };

  if (!isReady || !user) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
        <Navbar />
        <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-6">
          <div className="w-full rounded-lg border border-zinc-800 bg-zinc-900 p-8 text-center">
            <ShieldAlert className="mx-auto h-8 w-8 text-red-400" />
            <h1 className="mt-4 text-xl font-semibold text-white">Admin Access Required</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Your account ({user.email}) does not have administrator permissions.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950 text-white">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Admin: Plan & Stripe Price Configuration
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Configure USD Stripe Price IDs, credits, and availability. Stripe Price IDs are
            validated against Stripe (active &amp; USD) before saving.
          </p>
        </div>

        {feedback ? (
          <div
            className={`mb-6 rounded-md border p-4 text-sm ${
              feedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        ) : null}

        {isLoadingPlans ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-7 w-7 animate-spin text-zinc-400" />
          </div>
        ) : (
          <div className="space-y-4">
            {plans?.map((plan) => {
              const draft = getDraft(plan);

              return (
                <div
                  key={plan.id}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-zinc-400">
                        Code: {plan.code} · Type: {plan.type}
                      </span>
                    </div>
                    <label className="inline-flex items-center gap-2 text-sm text-zinc-300">
                      <input
                        type="checkbox"
                        checked={draft.isActive}
                        onChange={(e) => updateDraft(plan, 'isActive', e.target.checked)}
                        className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-sky-500"
                      />
                      Active
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Plan Name</label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => updateDraft(plan, 'name', e.target.value)}
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">
                        Price (USD Cents)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={draft.priceCents}
                        onChange={(e) =>
                          updateDraft(plan, 'priceCents', Number(e.target.value))
                        }
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Credits Granted</label>
                      <input
                        type="number"
                        min={0}
                        value={draft.creditsGranted}
                        onChange={(e) =>
                          updateDraft(plan, 'creditsGranted', Number(e.target.value))
                        }
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>

                    <div className="lg:col-span-2">
                      <label className="mb-1 block text-xs text-zinc-400">
                        Stripe Price ID (price_...)
                      </label>
                      <input
                        type="text"
                        value={draft.stripePriceId}
                        onChange={(e) => updateDraft(plan, 'stripePriceId', e.target.value)}
                        placeholder={plan.type === 'custom' ? 'N/A for custom plan' : 'price_...'}
                        disabled={plan.type === 'custom'}
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-sm text-white placeholder-zinc-600 focus:border-sky-500 focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex-1">
                      <label className="mb-1 block text-xs text-zinc-400">Description</label>
                      <input
                        type="text"
                        value={draft.description}
                        onChange={(e) => updateDraft(plan, 'description', e.target.value)}
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white focus:border-sky-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        updatePlanMutation.mutate({ id: plan.id, draft });
                      }}
                      disabled={updatePlanMutation.isPending}
                      className="inline-flex items-center justify-center rounded-md bg-sky-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-400 disabled:opacity-60"
                    >
                      {updatePlanMutation.isPending ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Save Changes
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Custom Enterprise Inquiries */}
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-medium text-white">Recent Enterprise Inquiries</h2>
          <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            {!inquiries || inquiries.length === 0 ? (
              <div className="p-6 text-sm text-zinc-400">No enterprise inquiries yet.</div>
            ) : (
              <table className="min-w-full divide-y divide-zinc-800">
                <thead className="bg-zinc-900/60">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      User
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Company
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Message
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="whitespace-nowrap px-5 py-3.5 text-sm text-zinc-300">
                        {inq.user?.email ?? 'Unknown'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-sm font-medium text-white">
                        {inq.metadata?.company ?? '-'}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-zinc-300">
                        {inq.metadata?.message ?? '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
