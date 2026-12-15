/**
 * API type definitions for DevMentorAI
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  version: string;
  copilotConnected: boolean;
  /** Initialization failure that left Copilot in mock mode */
  copilotError?: string;
  uptime: number;
  timestamp: string;
  /** Latest available version (if update check has run) */
  latestVersion?: string;
  /** Whether a newer version is available */
  updateAvailable?: boolean;
}

export type ModelPricingTier = 'free' | 'cheap' | 'standard' | 'premium';

export type ModelAccessProvider = 'github-copilot' | 'devin' | 'gemini' | string;

export interface ModelInfo {
  id: string;
  name: string;
  /** Model vendor/family provider, e.g. openai, anthropic, google. */
  provider: string;
  /** Access provider used to reach the model, e.g. github-copilot. */
  accessProvider?: ModelAccessProvider;
  /** Explicit model vendor when provider is reserved for backwards compatibility. */
  modelProvider?: string;
  available: boolean;
  description?: string;
  isDefault?: boolean;
  isRecommendedForQuickActions?: boolean;
  deprecated?: boolean;
  replacementModelId?: string;
  aliases?: string[];
  pricingTier?: ModelPricingTier;
  pricingMultiplier?: number;
  supportedReasoningEfforts?: string[];
}

export interface CopilotAuthStatus {
  isAuthenticated: boolean;
  login?: string | null;
  reason?: string;
  authType?: 'user' | 'env' | 'gh-cli' | 'hmac' | 'api-key' | 'token' | string;
  statusMessage?: string;
  mockMode?: boolean;
  initializationError?: string;
}

export interface CopilotQuotaStatus {
  used?: number | null;
  included?: number | null;
  remaining?: number | null;
  percentageUsed?: number | null;
  percentageRemaining?: number | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  raw?: Record<string, unknown>;
}
