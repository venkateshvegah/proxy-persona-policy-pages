import { useMutation, useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/lib/axios';
import type { BillingData, CheckoutStatusResponse, Plan } from '@/types/api';

export type { BillingData, CheckoutStatusResponse, Plan };

export const useBillingData = (enabled = true) => {
  return useQuery({
    queryKey: ['billingData'],
    enabled,
    queryFn: async (): Promise<BillingData> => {
      const response = await axiosInstance.get<BillingData>('/billing');
      return response.data;
    },
  });
};

export const usePlans = () => {
  return useQuery({
    queryKey: ['plans'],
    queryFn: async (): Promise<Plan[]> => {
      const response = await axiosInstance.get<Plan[]>('/billing/plans');
      return response.data;
    },
  });
};

export const useSubscribe = () => {
  return useMutation({
    mutationFn: async ({
      planCode,
      redirectUrl,
    }: {
      planCode: string;
      redirectUrl: string;
    }) => {
      const response = await axiosInstance.post<{ checkoutUrl: string }>('/billing/subscribe', {
        planCode,
        redirectUrl,
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
  });
};

export const useManageSubscription = () => {
  return useMutation({
    mutationFn: async ({ redirectUrl }: { redirectUrl: string }) => {
      const response = await axiosInstance.post<{ portalUrl: string }>('/billing/portal', {
        redirectUrl,
      });
      return response.data;
    },
    onSuccess: (data) => {
      if (data.portalUrl) {
        window.location.href = data.portalUrl;
      }
    },
  });
};

export const useCustomInquiry = () => {
  return useMutation({
    mutationFn: async ({ company, message }: { company: string; message: string }) => {
      const response = await axiosInstance.post<{ success: boolean }>('/billing/custom-inquiry', {
        company,
        message,
      });
      return response.data;
    },
  });
};

export const useCheckoutStatus = (sessionId: string | null) => {
  return useQuery({
    queryKey: ['checkoutStatus', sessionId],
    enabled: Boolean(sessionId),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === 'active' ? false : 2000;
    },
    queryFn: async (): Promise<CheckoutStatusResponse> => {
      const response = await axiosInstance.get<CheckoutStatusResponse>(
        `/billing/checkout-status?session_id=${encodeURIComponent(sessionId ?? '')}`,
      );
      return response.data;
    },
  });
};
