export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  profileImageUrl: string | null;
  timezone: string;
  locale: string | null;
  role: UserRole;
  createdAt: string;
  hasActiveSubscription: boolean;
  planCode?: string | null;
  availableCredits: number;
}

export interface AuthResponsePayload {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface RefreshResponsePayload {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface PlanFeatures {
  max_avatars?: number;
  voice_clone_enabled?: boolean;
  [key: string]: unknown;
}

export interface Plan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  billingInterval?: 'month' | 'year' | null;
  creditsGranted: number;
  features: PlanFeatures;
  stripePriceId?: string | null;
  isActive: boolean;
  type: 'subscription' | 'credit_pack' | 'custom';
}

export interface Transaction {
  id: string;
  title: string;
  dateLabel: string;
  amountLabel: string;
  status: 'success' | 'pending' | 'failed';
}

export interface BillingData {
  availableCredits: number;
  plan: {
    name: string;
    code: string;
    priceLabel: string;
    renewsOn: string;
    isActive: boolean;
    cancelAtPeriodEnd: boolean;
    status: string;
  };
  transactions: Transaction[];
}

export interface CheckoutStatusResponse {
  status: 'active' | 'pending';
  planCode: string | null;
  planName: string | null;
  availableCredits: number;
}

export interface ApiErrorResponse {
  statusCode?: number;
  code?: string;
  message?: string | string[];
}

export interface AdminInquiry {
  id: string;
  createdAt: string;
  metadata: {
    company?: string;
    message?: string;
  };
  user: {
    id: string;
    email: string;
    displayName: string | null;
  } | null;
}
