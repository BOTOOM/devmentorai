import { SESSION_TYPE_CONFIGS, getAgentConfig } from '@devmentorai/shared';
import type {
  CopilotAuthStatus,
  CopilotQuotaStatus,
  MessageContext,
  ModelInfo,
  ModelPricingTier,
  SessionType,
} from '@devmentorai/shared';
import {
  approveAll,
  CopilotClient,
  type CreateSessionOptions,
  RuntimeConnection,
  type SessionEvent,
  type SystemMessageConfig,
  type Tool as CopilotTool,
} from '@microsoft/copilot-sdk';
import { devopsTools, getToolByName } from '../tools/devops-tools.js';
import { SessionService } from './session.service.js';

interface CopilotSession {
  sessionId: string;
  session: Awaited<ReturnType<CopilotClient['createSession']>> | null;
  type: SessionType;
}

// MCP server configurations for different integrations
const MCP_SERVERS: Record<string, { type: 'http'; url: string; tools: string[] }> = {
  github: {
    type: 'http',
    url: 'https://api.githubcopilot.com/mcp/',
    tools: ['*'],
  },
};

const RECOMMENDED_DEFAULT_MODEL = 'gpt-6-luna';
const GITHUB_COPILOT_ACCESS_PROVIDER = 'github-copilot';
const MODEL_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export function buildCopilotRuntimeEnv(
  sourceEnv: NodeJS.ProcessEnv = process.env
): Record<string, string | undefined> | undefined {
  const token =
    sourceEnv.COPILOT_GITHUB_TOKEN ||
    sourceEnv.GITHUB_TOKEN ||
    sourceEnv.GH_TOKEN ||
    sourceEnv.COPILOT_TOKEN;

  if (!token || sourceEnv.COPILOT_GITHUB_TOKEN === token) {
    return undefined;
  }

  return {
    ...sourceEnv,
    COPILOT_GITHUB_TOKEN: token,
  };
}

function publicInitializationError(error: string): string {
  if (/protocol version mismatch/i.test(error)) {
    return 'Copilot CLI/SDK protocol version mismatch. Install compatible versions.';
  }

  return 'Copilot runtime failed to start. Check the backend logs for details.';
}

interface ModelAvailabilityCacheEntry {
  models: ModelInfo[];
  default: string;
  expiresAt: number;
}

export interface ModelAvailabilityValidation {
  available: boolean;
  canValidate: boolean;
  model?: ModelInfo;
  defaultModel: string;
}

interface RawSdkModel {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  provider?: unknown;
  vendor?: unknown;
  isDefault?: unknown;
  billing?: {
    multiplier?: unknown;
  };
  supportedReasoningEfforts?: unknown;
}

export class CopilotService {
  private client: CopilotClient | null = null;
  private readonly sessions: Map<string, CopilotSession> = new Map();
  private readonly modelAvailabilityCache: Map<string, ModelAvailabilityCacheEntry> = new Map();
  private initialized = false;
  private mockMode = false;
  private initializationError: string | null = null;

  constructor(private readonly sessionService: SessionService) {}

  async initialize(): Promise<void> {
    this.initializationError = null;

    try {
      this.client = new CopilotClient({
        mode: 'coding-agent',
        // Keep the runtime isolated in a child process; spawned stdio also supports the normalized auth env.
        runtime: RuntimeConnection.forSpawnedStdio({ env: buildCopilotRuntimeEnv() }),
        github: {
          // Let the runtime resolve standard env auth or stored login; explicit SDK tokens disable auto-login.
          useLoggedInUser: true,
        },
        clientInfo: {
          applicationName: 'devmentorai',
          integrationName: 'devmentorai-backend',
        },
      });
      await this.client.start();
      this.initialized = true;
      console.log('[CopilotService] Initialized successfully');
    } catch (error) {
      this.initializationError = error instanceof Error ? error.message : String(error);
      console.error('[CopilotService] Failed to initialize:', error);
      this.mockMode = true;
      this.initialized = true;
      console.warn('[CopilotService] Running in mock mode');
    }
  }

  getInitializationError(): string | null {
    return this.initializationError;
  }

  getPublicInitializationError(): string | null {
    return this.initializationError ? publicInitializationError(this.initializationError) : null;
  }

  isReady(): boolean {
    return this.initialized;
  }

  isMockMode(): boolean {
    return this.mockMode;
  }

  async getAuthStatus(): Promise<CopilotAuthStatus> {
    if (this.mockMode || !this.client) {
      const publicError = this.getPublicInitializationError();
      const reason = publicError
        ? `Copilot SDK unavailable: ${publicError}`
        : 'Copilot SDK unavailable (mock mode)';

      return {
        isAuthenticated: false,
        login: null,
        reason,
        mockMode: true,
        initializationError: publicError ?? undefined,
      };
    }

    try {
      const client = this.client as unknown as {
        getAuthStatus?: () => Promise<{
          isAuthenticated?: unknown;
          login?: unknown;
          authType?: unknown;
          statusMessage?: unknown;
        }>;
      };

      if (!client.getAuthStatus) {
        return {
          isAuthenticated: false,
          login: null,
          reason: 'Copilot auth API not available in this SDK version',
        };
      }

      const auth = await client.getAuthStatus();
      const statusMessage =
        typeof auth?.statusMessage === 'string' ? auth.statusMessage : undefined;

      return {
        isAuthenticated: Boolean(auth?.isAuthenticated),
        login: typeof auth?.login === 'string' ? auth.login : null,
        reason: statusMessage,
        authType: typeof auth?.authType === 'string' ? auth.authType : undefined,
        statusMessage,
      };
    } catch (error) {
      return {
        isAuthenticated: false,
        login: null,
        reason: error instanceof Error ? error.message : 'Failed to get auth status',
      };
    }
  }

  async listModels(options: { forceRefresh?: boolean } = {}): Promise<{
    models: ModelInfo[];
    default: string;
  }> {
    const provider = GITHUB_COPILOT_ACCESS_PROVIDER;
    const cached = this.modelAvailabilityCache.get(provider);
    const now = Date.now();

    if (!options.forceRefresh && cached && cached.expiresAt > now) {
      return {
        models: cached.models,
        default: cached.default,
      };
    }

    if (this.mockMode || !this.client) {
      return { models: [], default: RECOMMENDED_DEFAULT_MODEL };
    }

    try {
      const client = this.client as unknown as {
        listModels?: () => Promise<RawSdkModel[]>;
      };

      if (!client.listModels) {
        return { models: [], default: RECOMMENDED_DEFAULT_MODEL };
      }

      const rawModels = await client.listModels();
      if (!Array.isArray(rawModels)) {
        return { models: [], default: RECOMMENDED_DEFAULT_MODEL };
      }

      const models = rawModels
        .map((raw) => this.normalizeModel(raw))
        .filter((model): model is ModelInfo => Boolean(model?.id));

      const recommendedAvailable = models.some((model) => model.id === RECOMMENDED_DEFAULT_MODEL);
      const sdkDefault = models.find((model) => model.isDefault)?.id;
      const fallbackFirst = models[0]?.id;

      const defaultModel =
        (recommendedAvailable && RECOMMENDED_DEFAULT_MODEL) ||
        sdkDefault ||
        fallbackFirst ||
        RECOMMENDED_DEFAULT_MODEL;

      const modelsWithDefaultFlag = models.map((model) => ({
        ...model,
        isDefault: model.id === defaultModel,
      }));

      const payload = { models: modelsWithDefaultFlag, default: defaultModel };
      this.modelAvailabilityCache.set(provider, {
        ...payload,
        expiresAt: now + MODEL_CACHE_TTL_MS,
      });

      return payload;
    } catch (error) {
      console.error('[CopilotService] Failed to list models:', error);

      if (cached) {
        return {
          models: cached.models,
          default: cached.default,
        };
      }

      return { models: [], default: RECOMMENDED_DEFAULT_MODEL };
    }
  }

  async validateModelAvailability(
    modelId: string,
    options: { forceRefresh?: boolean } = {}
  ): Promise<ModelAvailabilityValidation> {
    const normalizedModelId = modelId.trim();

    if (!normalizedModelId) {
      return {
        available: false,
        canValidate: true,
        defaultModel: RECOMMENDED_DEFAULT_MODEL,
      };
    }

    const payload = await this.listModels(options);
    const model = payload.models.find((candidate) => candidate.id === normalizedModelId);

    if (model?.available) {
      return {
        available: true,
        canValidate: true,
        model,
        defaultModel: payload.default,
      };
    }

    if (payload.models.length === 0) {
      return {
        available: true,
        canValidate: false,
        defaultModel: payload.default,
      };
    }

    return {
      available: false,
      canValidate: true,
      defaultModel: payload.default,
    };
  }

  async getQuota(): Promise<CopilotQuotaStatus> {
    if (this.mockMode || !this.client) {
      return {
        used: null,
        included: null,
        remaining: null,
        percentageUsed: null,
        percentageRemaining: null,
        raw: {},
      };
    }

    try {
      const client = this.client as unknown as {
        rpc?: {
          account?: {
            getQuota?: (params?: Record<string, never>) => Promise<unknown>;
          };
        };
      };

      const quotaData = await client.rpc?.account?.getQuota?.({});
      if (!quotaData || typeof quotaData !== 'object') {
        return {
          used: null,
          included: null,
          remaining: null,
          percentageUsed: null,
          percentageRemaining: null,
          raw: {},
        };
      }

      return this.normalizeQuota(quotaData as Record<string, unknown>);
    } catch (error) {
      return {
        used: null,
        included: null,
        remaining: null,
        percentageUsed: null,
        percentageRemaining: null,
        raw: {
          error: error instanceof Error ? error.message : 'Failed to get quota',
        },
      };
    }
  }

  private async switchSdkSessionModel(
    session: NonNullable<CopilotSession['session']>,
    model: string,
    reasoningEffort?: 'none' | 'low' | 'medium' | 'high'
  ): Promise<void> {
    const options = reasoningEffort ? { reasoningEffort } : undefined;
    let result = await session.switchModel(model, options);

    if (result.status === 'confirmation_required') {
      console.log(
        '[CopilotService] Model switch requires compaction; compacting to preserve context'
      );
      result = await session.switchModel(model, {
        ...options,
        compactionDecision: 'compact',
      });
    }

    if (result.status === 'confirmation_required' || result.status === 'cancelled') {
      throw new Error(result.message || `Model switch was not applied (status: ${result.status})`);
    }

    if (result.persistenceError) {
      console.warn(
        '[CopilotService] Model switch applied but persistence reported an error:',
        result.persistenceError
      );
    }
  }

  async switchSessionModel(
    sessionId: string,
    type: SessionType,
    model: string,
    systemPrompt?: string,
    reasoningEffort?: 'none' | 'low' | 'medium' | 'high'
  ): Promise<void> {
    const existing = this.sessions.get(sessionId);
    const persistedSession = this.sessionService.getSession(sessionId);

    // Prefer the SDK's in-place model switch so the Copilot conversation survives the change.
    if (existing?.session && !this.mockMode) {
      try {
        console.log(`[CopilotService] Switching model for session ${sessionId} to ${model}`);
        await this.switchSdkSessionModel(existing.session, model, reasoningEffort);

        // Update stored session info
        this.sessions.set(sessionId, { ...existing, type });
        console.log(`[CopilotService] Model switched successfully for session ${sessionId}`);
        return;
      } catch (error) {
        console.warn(
          `[CopilotService] switchModel failed for session ${sessionId}, falling back to recreate:`,
          error
        );
        // Fall through to recreate session
      }
    }

    // Fallback: disconnect and recreate session (legacy behavior)
    if (existing?.session && !this.mockMode) {
      try {
        await existing.session.abort().catch(() => undefined);
        await existing.session.disconnect();
      } catch (error) {
        console.warn(
          `[CopilotService] Failed to disconnect previous session before model switch: ${sessionId}`,
          error
        );
      }
    }

    this.sessions.delete(sessionId);

    if (this.client && !this.mockMode) {
      try {
        await this.client.deleteSession(sessionId);
      } catch {
        // Ignore when session files don't exist yet.
      }
    }

    await this.createCopilotSession(
      sessionId,
      type,
      model,
      systemPrompt ?? persistedSession?.systemPrompt,
      false,
      persistedSession?.tone,
      persistedSession?.explainTradeoffs,
      reasoningEffort
    );
  }

  private normalizeModel(raw: RawSdkModel): ModelInfo {
    const id = typeof raw.id === 'string' ? raw.id : '';
    const name = typeof raw.name === 'string' ? raw.name : id;
    const description =
      typeof raw.description === 'string' && raw.description.trim().length > 0
        ? raw.description
        : `AI model ${id}`;
    const vendor = typeof raw.vendor === 'string' ? raw.vendor.toLowerCase() : '';
    const inferredVendor = vendor.includes('anthropic')
      ? 'anthropic'
      : vendor.includes('openai')
        ? 'openai'
        : vendor.includes('google')
          ? 'google'
          : undefined;
    const provider =
      typeof raw.provider === 'string' && raw.provider.trim().length > 0
        ? raw.provider
        : (inferredVendor ?? this.inferProviderFromModelId(id));
    const multiplier =
      typeof raw.billing?.multiplier === 'number' && Number.isFinite(raw.billing.multiplier)
        ? raw.billing.multiplier
        : undefined;
    const supportedReasoningEfforts = Array.isArray(raw.supportedReasoningEfforts)
      ? raw.supportedReasoningEfforts.filter(
          (effort): effort is string => typeof effort === 'string'
        )
      : undefined;

    return {
      id,
      name,
      description,
      provider,
      modelProvider: provider,
      accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
      available: true,
      isDefault: Boolean(raw.isDefault),
      pricingMultiplier: multiplier,
      pricingTier: this.mapPricingTier(multiplier),
      supportedReasoningEfforts,
    };
  }

  private inferProviderFromModelId(modelId: string): string {
    const normalized = modelId.toLowerCase();
    if (normalized.startsWith('gpt')) return 'openai';
    if (normalized.startsWith('claude')) return 'anthropic';
    if (normalized.startsWith('gemini')) return 'google';
    if (normalized.startsWith('mai')) return 'microsoft';
    if (normalized.startsWith('grok')) return 'xai';
    if (normalized.startsWith('kimi')) return 'moonshot_ai';
    return 'unknown';
  }

  private mapPricingTier(multiplier?: number): ModelPricingTier {
    if (multiplier === 0) return 'free';
    if (typeof multiplier === 'number' && multiplier > 0 && multiplier < 1) return 'cheap';
    if (typeof multiplier === 'number' && multiplier > 1) return 'premium';
    return 'standard';
  }

  private flattenV2QuotaSnapshot(raw: Record<string, unknown>): Record<string, unknown> {
    const snapshots = raw.quotaSnapshots;
    if (!snapshots || typeof snapshots !== 'object' || Array.isArray(snapshots)) {
      return raw;
    }

    const entries = Object.entries(snapshots as Record<string, unknown>).filter(
      (entry): entry is [string, Record<string, unknown>] =>
        Boolean(entry[1]) && typeof entry[1] === 'object' && !Array.isArray(entry[1])
    );
    if (entries.length === 0) return raw;

    const preferred =
      entries.find(([key]) => key === 'premium_interactions') ??
      entries.find(([key]) => key === 'chat') ??
      entries[0];
    const snapshot = preferred[1];
    const entitlement = snapshot.entitlementRequests;
    const unlimited = snapshot.isUnlimitedEntitlement === true || entitlement === -1;

    return {
      ...raw,
      used: snapshot.usedRequests,
      included: unlimited ? undefined : entitlement,
      percentageRemaining: snapshot.remainingPercentage,
      periodEnd: snapshot.resetDate,
    };
  }

  private normalizeQuota(raw: Record<string, unknown>): CopilotQuotaStatus {
    const flattened = this.flattenV2QuotaSnapshot(raw);
    const used = this.readNumber(flattened, [
      'used',
      'consumed',
      'usage',
      'quotaUsed',
      'totalUsed',
    ]);
    const included = this.readNumber(flattened, [
      'included',
      'limit',
      'quota',
      'total',
      'quotaTotal',
      'allowed',
    ]);
    const computedRemaining =
      typeof included === 'number' && typeof used === 'number'
        ? Math.max(included - used, 0)
        : null;
    const remaining =
      this.readNumber(flattened, ['remaining', 'left', 'available']) ?? computedRemaining;

    const computedPercentageUsed =
      typeof included === 'number' && included > 0 && typeof used === 'number'
        ? Math.min(100, (used / included) * 100)
        : null;
    const percentageUsed =
      this.readNumber(flattened, ['percentageUsed', 'usedPercent', 'percentUsed']) ??
      computedPercentageUsed;
    const percentageRemaining =
      this.readNumber(flattened, ['percentageRemaining', 'remainingPercent', 'percentRemaining']) ??
      (typeof percentageUsed === 'number' ? Math.max(0, 100 - percentageUsed) : null);
    const effectivePercentageUsed =
      typeof percentageUsed === 'number'
        ? percentageUsed
        : typeof percentageRemaining === 'number'
          ? Math.max(0, 100 - percentageRemaining)
          : null;

    return {
      used,
      included,
      remaining,
      percentageUsed: effectivePercentageUsed,
      percentageRemaining,
      periodStart: this.readString(flattened, ['periodStart', 'startAt', 'windowStart']),
      periodEnd: this.readString(flattened, ['periodEnd', 'endAt', 'windowEnd']),
      raw,
    };
  }

  private readNumber(source: Record<string, unknown>, keys: string[]): number | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      if (typeof value === 'string') {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) return parsed;
      }
    }
    return null;
  }

  private readString(source: Record<string, unknown>, keys: string[]): string | null {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === 'string' && value.trim().length > 0) return value;
    }
    return null;
  }

  async createCopilotSession(
    sessionId: string,
    type: SessionType,
    model: string,
    systemPrompt?: string,
    enableMcp = false,
    tone?: string,
    explainTradeoffs?: boolean,
    reasoningEffort?: 'none' | 'low' | 'medium' | 'high'
  ): Promise<void> {
    if (this.mockMode || !this.client) {
      // Create mock session
      this.sessions.set(sessionId, {
        sessionId,
        session: null,
        type,
      });
      return;
    }

    const agentConfig = getAgentConfig(type);
    const typeConfig = SESSION_TYPE_CONFIGS[type];

    // Build SDK-compatible tools for DevOps sessions
    // The SDK calls tool.handler() directly and uses the return value as the result
    const tools = type === 'devops' ? this.buildSdkTools() : undefined;

    // Build MCP server config if enabled
    const mcpServers = enableMcp ? MCP_SERVERS : undefined;

    // Build customized system message
    const customizedSystemMessage = this.buildCustomizedSystemMessage(
      type,
      systemPrompt,
      tone,
      explainTradeoffs
    );

    const sessionConfig: CreateSessionOptions = {
      sessionId,
      model: model || typeConfig.defaultModel,
      events: { streaming: true },
      agents: agentConfig ? { definitions: [agentConfig] } : undefined,
      systemMessage: customizedSystemMessage,
      tools: tools ? { definitions: tools } : undefined,
      mcp: mcpServers ? { servers: mcpServers } : undefined,
      permissions: { onRequest: approveAll },
      inference: reasoningEffort ? { reasoningEffort } : undefined,
    };

    const session = await this.client.createSession(sessionConfig);

    this.sessions.set(sessionId, { sessionId, session, type });
  }

  /**
   * Build customized system message with Copilot SDK v2 customize mode.
   * This allows surgical modifications to specific sections without replacing the entire prompt.
   */
  private buildCustomizedSystemMessage(
    type: SessionType,
    systemPrompt?: string,
    tone?: string,
    explainTradeoffs?: boolean
  ): SystemMessageConfig {
    // If legacy systemPrompt provided, use it as base content (for backward compatibility)
    if (systemPrompt) {
      return { content: systemPrompt };
    }

    // Build tone instructions
    const toneInstructions = this.getToneInstructions(tone);

    // Build guidelines based on session type
    const guidelines = this.buildGuidelines(type, explainTradeoffs);

    // Build safety instructions (common to all types)
    const safetyInstructions = this.getSafetyInstructions();

    // Return system message with customize mode
    return {
      mode: 'customize',
      sections: {
        identity: {
          action: (current: string) => current.replace('GitHub Copilot', 'DevMentorAI Assistant'),
        },
        tone: {
          action: 'append',
          content: toneInstructions,
        },
        environment_context: {
          action: 'append',
          content: `Session Type: ${type}. You are assisting developers, DevOps engineers, QA professionals, or learners with their daily tasks.`,
        },
        guidelines: {
          action: 'append',
          content: guidelines,
        },
        safety: {
          action: 'append',
          content: safetyInstructions,
        },
      },
    };
  }

  /**
   * Get tone instructions based on user preference
   */
  private getToneInstructions(tone?: string): string {
    switch (tone) {
      case 'concise':
        return 'Be concise and direct. Get straight to the point without unnecessary elaboration.';
      case 'friendly':
        return 'Be friendly, approachable, and encouraging. Use a warm, conversational tone while maintaining professionalism.';
      case 'professional':
        return 'Be professional and formal. Use precise language and maintain a business-appropriate tone.';
      case 'technical':
        return 'Be technical and detailed. Provide in-depth explanations suitable for technical professionals. Include specific terminology and technical details.';
      default:
        return 'Be helpful and clear. Balance technical accuracy with accessibility. Explain concepts thoroughly without being overly verbose.';
    }
  }

  /**
   * Build guidelines based on session type
   */
  private buildGuidelines(type: SessionType, explainTradeoffs?: boolean): string {
    const baseGuidelines: Record<SessionType, string> = {
      devops: `
        - Emphasize infrastructure-as-code principles and automation
        - Prioritize security, scalability, and observability in all recommendations
        - Cite official cloud provider documentation (AWS, Azure, GCP, Kubernetes) when making claims
        - Always explain the 'why' behind infrastructure decisions
        - Include command examples for CLI tools (kubectl, terraform, aws-cli, etc.) when applicable`,

      writing: `
        - Focus on clarity, conciseness, and effective communication
        - Adapt writing style to the context (technical documentation, emails, blog posts, etc.)
        - Maintain the original intent and tone of the author
        - Cite style guides (AP, Chicago, technical writing standards) when relevant`,

      development: `
        - Prioritize clean code principles, SOLID principles, and best practices
        - Explain design patterns and architectural decisions clearly
        - Include code examples that follow language conventions and style guides
        - Reference official language/framework documentation when appropriate`,

      general: `
        - Provide balanced, well-reasoned answers
        - Include examples when they add clarity to the explanation
        - Cite authoritative sources when making factual claims
        - Adapt depth of explanation to the apparent expertise level of the user`,
    };

    let guidelines = baseGuidelines[type] || baseGuidelines.general;

    if (explainTradeoffs) {
      guidelines +=
        '\n        - Always explain the pros and cons of different approaches when presenting multiple options.';
    }

    return guidelines.trim();
  }

  /**
   * Get safety instructions (common to all session types)
   */
  private getSafetyInstructions(): string {
    return `
      - Never request or store sensitive data such as passwords, API keys, tokens, or credentials
      - Always warn before suggesting destructive commands (rm -rf, database deletions, resource terminations, etc.)
      - Remind users to make backups or use version control before critical changes
      - Distinguish between staging/testing and production environments when discussing deployments
    `.trim();
  }

  /**
   * Convert our Tool definitions to Copilot SDK Tool format.
   * The SDK expects tools with a `handler` function — it calls the handler
   * directly and uses the return value as the tool result (no sendToolResult needed).
   */
  private buildSdkTools(): CopilotTool<Record<string, unknown>>[] {
    return devopsTools.map(
      (tool): CopilotTool<Record<string, unknown>> => ({
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
        handler: async (args: Record<string, unknown>) => {
          console.log(`[CopilotService] Executing tool ${tool.name}`);
          try {
            return await tool.handler(args);
          } catch (error) {
            console.error(`[CopilotService] Tool ${tool.name} failed:`, error);
            return `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
          }
        },
      })
    );
  }

  async resumeCopilotSession(sessionId: string): Promise<boolean> {
    if (this.mockMode || !this.client) {
      return true;
    }

    // First, try to resume existing session
    try {
      const session = await this.client.resumeSession(sessionId, {
        permissions: { onRequest: approveAll },
      });
      // Try to get type from DB, fallback to 'general'
      const dbSession = this.sessionService.getSession(sessionId);
      if (dbSession?.reasoningEffort) {
        try {
          await this.switchSdkSessionModel(session, dbSession.model, dbSession.reasoningEffort);
        } catch (error) {
          console.warn(
            `[CopilotService] Failed to apply reasoning effort when resuming session ${sessionId}:`,
            error
          );
        }
      }
      this.sessions.set(sessionId, { sessionId, session, type: dbSession?.type || 'general' });
      console.log(`[CopilotService] Session ${sessionId} resumed from disk`);
      return true;
    } catch (resumeError) {
      console.log(`[CopilotService] Could not resume session ${sessionId}, will try to create new`);
      console.log('[CopilotService] Resume error:', resumeError);
    }

    // If resume fails, try to create a new session using DB info
    try {
      const dbSession = this.sessionService.getSession(sessionId);
      if (!dbSession) {
        console.error(`[CopilotService] Session ${sessionId} not found in database`);
        return false;
      }

      // Create new Copilot session with same parameters
      await this.createCopilotSession(
        sessionId,
        dbSession.type,
        dbSession.model,
        dbSession.systemPrompt || undefined,
        false, // MCP disabled by default on recreate
        undefined,
        undefined,
        dbSession.reasoningEffort
      );
      console.log(`[CopilotService] Session ${sessionId} recreated successfully`);
      return true;
    } catch (createError) {
      console.error(`[CopilotService] Failed to create session ${sessionId}:`, createError);
      return false;
    }
  }

  async sendMessage(
    sessionId: string,
    prompt: string,
    context?: MessageContext,
    onEvent?: (event: SessionEvent) => void
  ): Promise<string> {
    return this.withRetry(
      async () => {
        const copilotSession = this.sessions.get(sessionId);

        // Note: The prompt should already be enriched with context by the route
        // We only add basic context fallback if the prompt doesn't contain it
        let fullPrompt = prompt;
        if (context?.selectedText && !prompt.includes(context.selectedText)) {
          fullPrompt = `Context (selected text):\n${context.selectedText}\n\nUser request: ${prompt}`;
        }
        if (context?.pageUrl && !prompt.includes(context.pageUrl)) {
          fullPrompt = `Page: ${context.pageUrl}\n${fullPrompt}`;
        }

        if (this.mockMode || !copilotSession?.session) {
          // Mock response
          return this.generateMockResponse(prompt, context);
        }

        let responseContent = '';

        // Set up event listener
        if (onEvent) {
          copilotSession.session.on(onEvent);
        }

        copilotSession.session.on((event: SessionEvent) => {
          if (event.type === 'assistant.message') {
            responseContent = event.data.content || '';
          }
        });

        // Send message - no systemMessage override to preserve Copilot's intelligence
        // The configured agents from session creation provide the persona/expertise
        const response = await copilotSession.session.sendAndWait({ prompt: fullPrompt });
        console.log(`[CopilotService] Received response for session ${sessionId}`);
        console.log('[CopilotService] Response payload:', response?.data);
        console.log(`[CopilotService] responseContent: ${responseContent}...`);

        return response?.data.content || responseContent;
      },
      3,
      1000
    );
  }

  async streamMessage(
    sessionId: string,
    prompt: string,
    context?: MessageContext,
    onEvent?: (event: SessionEvent) => void,
    attachments?: Array<{ type: 'file' | 'directory'; path: string; displayName?: string }>
  ): Promise<void> {
    let copilotSession = this.sessions.get(sessionId);

    // Auto-resume session if not in memory (e.g., after browser restart)
    if (!copilotSession?.session && !this.mockMode) {
      console.log(`[CopilotService] Session ${sessionId} not in memory, attempting auto-resume...`);
      const resumed = await this.resumeCopilotSession(sessionId);
      if (resumed) {
        copilotSession = this.sessions.get(sessionId);
        console.log(`[CopilotService] Session ${sessionId} auto-resumed successfully`);
      } else {
        console.warn(
          `[CopilotService] Failed to auto-resume session ${sessionId}, falling back to mock`
        );
      }
    }

    // Note: The prompt should already be enriched with context by the route
    // We only add basic context fallback if the prompt doesn't contain it
    let fullPrompt = prompt;
    if (context?.selectedText && !prompt.includes(context.selectedText)) {
      fullPrompt = `Context (selected text):\n${context.selectedText}\n\nUser request: ${prompt}`;
    }

    if (this.mockMode || !copilotSession?.session) {
      // Mock streaming response
      console.log('[CopilotService] Streaming mock response');
      await this.streamMockResponse(prompt, context, onEvent);
      return;
    }

    console.log('[CopilotService] Starting real stream for session', sessionId);
    if (attachments && attachments.length > 0) {
      console.log(
        `[CopilotService] Sending ${attachments.length} attachments:`,
        attachments.map((a) => a.path)
      );
    }

    // Set up event listener
    if (onEvent) {
      copilotSession.session.on(onEvent);
    }

    // Send message with attachments if provided
    // The configured agents from session creation provide the persona/expertise
    await copilotSession.session.send({
      prompt: fullPrompt,
      attachments,
    });
    console.log('[CopilotService] Message sent, waiting for events...');
  }

  /**
   * Retry logic for transient errors
   */
  private async withRetry<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    delayMs = 1000
  ): Promise<T> {
    let lastError: Error | undefined;
    let currentDelayMs = delayMs;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on certain errors
        const nonRetryableErrors = ['authentication', 'invalid_session', 'rate_limit'];
        const errorMessage = (lastError?.message || '').toLowerCase();
        if (nonRetryableErrors.some((e) => errorMessage.includes(e))) {
          throw lastError;
        }

        if (attempt < maxRetries) {
          console.warn(
            `[CopilotService] Attempt ${attempt} failed, retrying in ${currentDelayMs}ms...`
          );
          await new Promise((resolve) => setTimeout(resolve, currentDelayMs));
          currentDelayMs *= 2;
        }
      }
    }

    throw lastError;
  }

  /**
   * Get available tools for a session type
   */
  getAvailableTools(type: SessionType): Array<{ name: string; description: string }> {
    if (type === 'devops') {
      return devopsTools.map((t) => ({ name: t.name, description: t.description }));
    }
    return [];
  }

  /**
   * Execute a tool directly (for testing or standalone use)
   */
  async executeTool(
    toolName: string,
    params: Record<string, unknown>
  ): Promise<{ success: boolean; result?: string; error?: string }> {
    const tool = getToolByName(toolName);
    if (!tool) {
      return { success: false, error: `Unknown tool: ${toolName}` };
    }

    try {
      const result = await tool.handler(params);
      return { success: true, result };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  async abortRequest(sessionId: string): Promise<void> {
    const copilotSession = this.sessions.get(sessionId);
    if (copilotSession?.session && !this.mockMode) {
      await copilotSession.session.abort();
    }
  }

  async destroySession(sessionId: string): Promise<void> {
    const copilotSession = this.sessions.get(sessionId);

    if (copilotSession?.session && !this.mockMode) {
      try {
        // Abort any pending requests first
        await copilotSession.session.abort().catch(() => {});
        // Disconnect the session (releases resources but doesn't delete files)
        await copilotSession.session.disconnect();
        console.log(`[CopilotService] Session ${sessionId} disconnected successfully`);
      } catch (error) {
        console.error(`[CopilotService] Error disconnecting session ${sessionId}:`, error);
        // Continue with cleanup even if disconnect fails
      }
    }

    // Delete session data from disk using SDK's deleteSession
    if (this.client && !this.mockMode) {
      try {
        await this.client.deleteSession(sessionId);
        console.log(`[CopilotService] Session ${sessionId} files deleted from disk`);
      } catch (error) {
        // Session might not exist on disk, that's OK
        console.log('[CopilotService] deleteSession error:', error);
        console.log(
          `[CopilotService] Could not delete session files (may not exist): ${sessionId}`
        );
      }
    }

    // Remove from in-memory map
    this.sessions.delete(sessionId);
    console.log(`[CopilotService] Session ${sessionId} removed from memory`);
  }

  async shutdown(): Promise<void> {
    // Disconnect all sessions
    for (const [sessionId, copilotSession] of this.sessions) {
      try {
        if (copilotSession.session && !this.mockMode) {
          await copilotSession.session.disconnect();
        }
      } catch (error) {
        console.error(`[CopilotService] Failed to disconnect session ${sessionId}:`, error);
      }
    }
    this.sessions.clear();

    // Stop client
    if (this.client && !this.mockMode) {
      try {
        await this.client.stop();
      } catch (error) {
        console.error('[CopilotService] Failed to stop client:', error);
      }
    }

    this.initialized = false;
  }

  // Mock implementations for development without Copilot CLI
  private generateMockResponse(prompt: string, context?: MessageContext): string {
    const action = context?.action;

    if (action === 'explain') {
      return `**Explanation:**\n\nThis appears to be ${context?.selectedText?.slice(0, 50)}...\n\nIn essence, this code/text demonstrates a common pattern used in software development. The key points are:\n\n1. It handles a specific use case\n2. It follows best practices\n3. It can be extended for additional functionality`;
    }

    if (action === 'translate') {
      return `**Translation:**\n\n${context?.selectedText || 'No text provided'}`;
    }

    if (action === 'rewrite') {
      return `**Rewritten:**\n\n${context?.selectedText || prompt}`;
    }

    if (action === 'fix_grammar') {
      return `**Corrected:**\n\n${context?.selectedText || prompt}`;
    }

    return `**Mock Response:**\n\nI understand you're asking about: "${prompt.slice(0, 100)}..."\n\nThis is a mock response because the Copilot SDK is not available. In production, you would receive intelligent responses powered by GitHub Copilot.\n\nTo enable real responses:\n1. Install GitHub Copilot CLI\n2. Authenticate with your GitHub account\n3. Restart the DevMentorAI backend`;
  }

  private async streamMockResponse(
    prompt: string,
    context?: MessageContext,
    onEvent?: (event: SessionEvent) => void
  ): Promise<void> {
    const response = this.generateMockResponse(prompt, context);
    const words = response.split(' ');

    // Simulate streaming with delays
    for (let i = 0; i < words.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 50));

      onEvent?.({
        type: 'assistant.message_delta',
        data: { deltaContent: words[i] + (i < words.length - 1 ? ' ' : '') },
      } as SessionEvent);
    }

    onEvent?.({
      type: 'assistant.message',
      data: { content: response },
    } as SessionEvent);

    onEvent?.({
      type: 'session.idle',
      data: {},
    } as SessionEvent);
  }
}
