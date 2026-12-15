import Database from 'better-sqlite3';
import { CopilotClient } from '@microsoft/copilot-sdk';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCopilotRuntimeEnv, CopilotService } from '../../src/services/copilot.service';
import { SessionService } from '../../src/services/session.service';

type TestStreamEvent = {
  type: string;
  data?: {
    content?: string;
  };
};

// Mock the Copilot SDK
vi.mock('@microsoft/copilot-sdk', () => ({
  approveAll: vi.fn(),
  RuntimeConnection: {
    forSpawnedStdio: vi.fn((options?: unknown) => ({ type: 'spawned-stdio', options })),
  },
  CopilotClient: vi.fn().mockImplementation(() => ({
    start: vi.fn().mockRejectedValue(new Error('Mock: Copilot CLI not available')),
    stop: vi.fn().mockResolvedValue([]),
    createSession: vi.fn(),
    resumeSession: vi.fn(),
  })),
}));

describe('CopilotService', () => {
  let db: Database.Database;
  let sessionService: SessionService;
  let copilotService: CopilotService;

  beforeEach(() => {
    db = new Database(':memory:');

    // Initialize schema
    db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        status TEXT DEFAULT 'active',
        model TEXT,
        system_prompt TEXT,
        custom_agent TEXT,
        tone TEXT,
        explain_tradeoffs INTEGER,
        reasoning_effort TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        message_count INTEGER DEFAULT 0
      );
      
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        metadata TEXT,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );
    `);

    sessionService = new SessionService(db);
    copilotService = new CopilotService(sessionService);
  });

  afterEach(async () => {
    await copilotService.shutdown();
    db.close();
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  describe('initialization', () => {
    it('should initialize in mock mode when Copilot CLI is not available', async () => {
      await copilotService.initialize();

      expect(copilotService.isReady()).toBe(true);
      expect(copilotService.isMockMode()).toBe(true);
    });

    it('should report ready state after initialization', async () => {
      expect(copilotService.isReady()).toBe(false);

      await copilotService.initialize();

      expect(copilotService.isReady()).toBe(true);
    });

    it('does not pass ambient GitHub tokens as explicit SDK tokens', async () => {
      vi.stubEnv('GITHUB_TOKEN', 'ambient-token');

      await copilotService.initialize();

      const options = vi.mocked(CopilotClient).mock.calls[0]?.[0];
      expect(options).not.toHaveProperty('gitHubToken');
      expect(options?.github?.useLoggedInUser).toBe(true);
    });

    it('surfaces sanitized initialization failures in auth status', async () => {
      await copilotService.initialize();

      const status = await copilotService.getAuthStatus();

      expect(status.isAuthenticated).toBe(false);
      expect(status.mockMode).toBe(true);
      expect(copilotService.getInitializationError()).toContain('Mock: Copilot CLI not available');
      expect(status.initializationError).toBe(
        'Copilot runtime failed to start. Check the backend logs for details.'
      );
      expect(status.reason).toContain('Copilot runtime failed to start');
      expect(status.reason).not.toContain('Mock: Copilot CLI not available');
    });

    it('returns detailed auth status from the SDK', async () => {
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          getAuthStatus: ReturnType<typeof vi.fn>;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        getAuthStatus: vi.fn().mockResolvedValue({
          isAuthenticated: false,
          authType: 'env',
          statusMessage: 'Token expired',
        }),
        stop: vi.fn().mockResolvedValue(undefined),
      };

      const status = await copilotService.getAuthStatus();

      expect(status.isAuthenticated).toBe(false);
      expect(status.authType).toBe('env');
      expect(status.statusMessage).toBe('Token expired');
      expect(status.reason).toBe('Token expired');
    });
  });

  describe('runtime auth environment', () => {
    it('maps the legacy COPILOT_TOKEN to the standard runtime variable', () => {
      expect(buildCopilotRuntimeEnv({ COPILOT_TOKEN: 'legacy-token' })).toMatchObject({
        COPILOT_GITHUB_TOKEN: 'legacy-token',
      });
    });

    it('normalizes GITHUB_TOKEN and GH_TOKEN to the standard runtime variable', () => {
      expect(buildCopilotRuntimeEnv({ GITHUB_TOKEN: 'github-token' })).toMatchObject({
        COPILOT_GITHUB_TOKEN: 'github-token',
      });
      expect(buildCopilotRuntimeEnv({ GH_TOKEN: 'gh-token' })).toMatchObject({
        COPILOT_GITHUB_TOKEN: 'gh-token',
      });
    });

    it('keeps GITHUB_TOKEN ahead of an inherited GH_TOKEN', () => {
      expect(
        buildCopilotRuntimeEnv({ GITHUB_TOKEN: 'valid-copilot-token', GH_TOKEN: 'gh-cli-token' })
      ).toMatchObject({
        COPILOT_GITHUB_TOKEN: 'valid-copilot-token',
      });
    });

    it('does not override an explicit COPILOT_GITHUB_TOKEN', () => {
      expect(
        buildCopilotRuntimeEnv({
          COPILOT_TOKEN: 'legacy-token',
          COPILOT_GITHUB_TOKEN: 'standard-token',
        })
      ).toBeUndefined();
    });
  });

  describe('model availability validation', () => {
    it('allows models when SDK availability cannot be validated', async () => {
      await copilotService.initialize();

      const validation = await copilotService.validateModelAvailability('gpt-5-mini');

      expect(validation.available).toBe(true);
      expect(validation.canValidate).toBe(false);
      expect(validation.defaultModel).toBe('gpt-5-mini');
    });

    it('rejects models that are absent from a populated availability list', async () => {
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          listModels: ReturnType<typeof vi.fn>;
        };
      };

      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        listModels: vi.fn().mockResolvedValue([
          {
            id: 'gpt-5-mini',
            name: 'GPT-5 Mini',
            provider: 'openai',
            isDefault: true,
          },
        ]),
      };

      const validation = await copilotService.validateModelAvailability('claude-3-5-haiku');

      expect(validation.available).toBe(false);
      expect(validation.canValidate).toBe(true);
      expect(validation.defaultModel).toBe('gpt-5-mini');
    });
  });

  describe('SDK v2 response normalization', () => {
    it('normalizes v2 quota snapshots for the existing API shape', () => {
      const serviceWithInternals = copilotService as unknown as {
        normalizeQuota(raw: Record<string, unknown>): {
          used: number | null;
          included: number | null;
          remaining: number | null;
          percentageUsed: number | null;
          percentageRemaining: number | null;
          periodEnd?: string | null;
        };
      };

      const quota = serviceWithInternals.normalizeQuota({
        quotaSnapshots: {
          premium_interactions: {
            isUnlimitedEntitlement: false,
            entitlementRequests: 300,
            usedRequests: 45,
            usageAllowedWithExhaustedQuota: false,
            remainingPercentage: 85,
            overage: 0,
            overageAllowedWithExhaustedQuota: false,
            resetDate: '2027-01-01T00:00:00Z',
          },
        },
      });

      expect(quota).toMatchObject({
        used: 45,
        included: 300,
        remaining: 255,
        percentageUsed: 15,
        percentageRemaining: 85,
        periodEnd: '2027-01-01T00:00:00Z',
      });
    });

    it('uses v2 vendor metadata when deriving model providers', () => {
      const serviceWithInternals = copilotService as unknown as {
        normalizeModel(raw: Record<string, unknown>): { provider: string };
      };

      expect(
        serviceWithInternals.normalizeModel({
          id: 'claude-sonnet-4.5',
          name: 'Claude Sonnet 4.5',
          vendor: 'Anthropic',
          provider: { id: 'copilot', kind: 'copilot', label: 'Copilot' },
        }).provider
      ).toBe('anthropic');
    });
  });

  describe('session management', () => {
    beforeEach(async () => {
      await copilotService.initialize();
    });

    it('should create a mock session for DevOps type', async () => {
      await copilotService.createCopilotSession('test-session-1', 'devops', 'gpt-5-mini');

      // Should not throw in mock mode
      expect(copilotService.isMockMode()).toBe(true);
    });

    it('should create a mock session for Writing type', async () => {
      await copilotService.createCopilotSession('test-session-2', 'writing', 'gpt-5-mini');

      expect(copilotService.isMockMode()).toBe(true);
    });

    it('should create a mock session with custom system prompt', async () => {
      await copilotService.createCopilotSession(
        'test-session-3',
        'general',
        'gpt-5-mini',
        'Custom system prompt for testing'
      );

      expect(copilotService.isMockMode()).toBe(true);
    });

    it('passes none reasoning effort to SDK session creation and model switching', async () => {
      const sdkSession = {
        disconnect: vi.fn().mockResolvedValue(undefined),
        switchModel: vi.fn().mockResolvedValue({ status: 'applied' }),
      };
      const createSession = vi.fn().mockResolvedValue(sdkSession);
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          createSession: typeof createSession;
          deleteSession: ReturnType<typeof vi.fn>;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        createSession,
        deleteSession: vi.fn().mockResolvedValue(undefined),
        stop: vi.fn().mockResolvedValue(undefined),
      };

      await copilotService.createCopilotSession(
        'reasoning-session',
        'writing',
        'gpt-6-luna',
        undefined,
        false,
        undefined,
        undefined,
        'none'
      );
      await copilotService.switchSessionModel(
        'reasoning-session',
        'writing',
        'gpt-5.6-luna',
        undefined,
        'none'
      );

      expect(createSession).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'gpt-6-luna',
          inference: { reasoningEffort: 'none' },
        })
      );
      expect(sdkSession.switchModel).toHaveBeenCalledWith('gpt-5.6-luna', {
        reasoningEffort: 'none',
      });
    });

    it('compacts in place when a model switch requires confirmation', async () => {
      const sdkSession = {
        disconnect: vi.fn().mockResolvedValue(undefined),
        switchModel: vi
          .fn()
          .mockResolvedValueOnce({ status: 'confirmation_required' })
          .mockResolvedValueOnce({ status: 'applied' }),
      };
      const createSession = vi.fn().mockResolvedValue(sdkSession);
      const deleteSession = vi.fn().mockResolvedValue(undefined);
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          createSession: typeof createSession;
          deleteSession: typeof deleteSession;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        createSession,
        deleteSession,
        stop: vi.fn().mockResolvedValue(undefined),
      };

      await copilotService.createCopilotSession(
        'compaction-session',
        'writing',
        'gpt-6-luna',
        undefined,
        false,
        undefined,
        undefined,
        'none'
      );
      await copilotService.switchSessionModel(
        'compaction-session',
        'writing',
        'gpt-5.6-luna',
        undefined,
        'none'
      );

      expect(sdkSession.switchModel).toHaveBeenNthCalledWith(1, 'gpt-5.6-luna', {
        reasoningEffort: 'none',
      });
      expect(sdkSession.switchModel).toHaveBeenNthCalledWith(2, 'gpt-5.6-luna', {
        reasoningEffort: 'none',
        compactionDecision: 'compact',
      });
      expect(deleteSession).not.toHaveBeenCalled();
      expect(sdkSession.disconnect).not.toHaveBeenCalled();
    });

    it('should resume session in mock mode', async () => {
      const result = await copilotService.resumeCopilotSession('any-session-id');

      expect(result).toBe(true);
    });

    it('applies the stored reasoning effort when resuming a session', async () => {
      const dbSession = sessionService.createSession({
        name: 'Resumable Writing Assistant',
        type: 'writing',
        model: 'gpt-6-luna',
        reasoningEffort: 'none',
      });
      const sdkSession = {
        disconnect: vi.fn().mockResolvedValue(undefined),
        switchModel: vi.fn().mockResolvedValue({ status: 'applied' }),
      };
      const resumeSession = vi.fn().mockResolvedValue(sdkSession);
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          resumeSession: typeof resumeSession;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        resumeSession,
        stop: vi.fn().mockResolvedValue(undefined),
      };

      await expect(copilotService.resumeCopilotSession(dbSession.id)).resolves.toBe(true);

      expect(sdkSession.switchModel).toHaveBeenCalledWith('gpt-6-luna', {
        reasoningEffort: 'none',
      });
    });

    it('does not change the model when the stored reasoning effort is null', async () => {
      const dbSession = sessionService.createSession({
        name: 'Resumable Writing Assistant',
        type: 'writing',
        model: 'gpt-6-luna',
      });
      const sdkSession = {
        disconnect: vi.fn().mockResolvedValue(undefined),
        switchModel: vi.fn().mockResolvedValue({ status: 'applied' }),
      };
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          resumeSession: ReturnType<typeof vi.fn>;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        resumeSession: vi.fn().mockResolvedValue(sdkSession),
        stop: vi.fn().mockResolvedValue(undefined),
      };

      await expect(copilotService.resumeCopilotSession(dbSession.id)).resolves.toBe(true);

      expect(sdkSession.switchModel).not.toHaveBeenCalled();
    });

    it('keeps a resumed session when applying the stored reasoning effort fails', async () => {
      const dbSession = sessionService.createSession({
        name: 'Resumable Writing Assistant',
        type: 'writing',
        model: 'gpt-6-luna',
        reasoningEffort: 'none',
      });
      const sdkSession = {
        disconnect: vi.fn().mockResolvedValue(undefined),
        switchModel: vi.fn().mockRejectedValue(new Error('Unsupported reasoning effort')),
      };
      const serviceWithInternals = copilotService as unknown as {
        mockMode: boolean;
        client: {
          resumeSession: ReturnType<typeof vi.fn>;
          stop: ReturnType<typeof vi.fn>;
        };
      };
      serviceWithInternals.mockMode = false;
      serviceWithInternals.client = {
        resumeSession: vi.fn().mockResolvedValue(sdkSession),
        stop: vi.fn().mockResolvedValue(undefined),
      };
      vi.spyOn(console, 'warn').mockImplementation(() => {});

      await expect(copilotService.resumeCopilotSession(dbSession.id)).resolves.toBe(true);

      expect(sdkSession.switchModel).toHaveBeenCalledOnce();
    });

    it('should destroy session without error', async () => {
      await copilotService.createCopilotSession('test-session-4', 'devops', 'gpt-5-mini');

      // Should not throw
      await copilotService.destroySession('test-session-4');
    });
  });

  describe('mock message handling', () => {
    beforeEach(async () => {
      await copilotService.initialize();
      await copilotService.createCopilotSession('mock-session', 'devops', 'gpt-5-mini');
    });

    it('should generate mock response for explain action', async () => {
      const response = await copilotService.sendMessage('mock-session', 'Explain this code', {
        action: 'explain',
        selectedText: 'const x = 1;',
      });

      expect(response).toContain('Explanation');
    });

    it('should generate mock response for translate action', async () => {
      const response = await copilotService.sendMessage('mock-session', 'Translate this', {
        action: 'translate',
        selectedText: 'Hello world',
      });

      expect(response).toContain('Translation');
    });

    it('should generate mock response for rewrite action', async () => {
      const response = await copilotService.sendMessage('mock-session', 'Rewrite this text', {
        action: 'rewrite',
        selectedText: 'Original text',
      });

      expect(response).toContain('Rewritten');
    });

    it('should generate mock response for fix_grammar action', async () => {
      const response = await copilotService.sendMessage('mock-session', 'Fix grammar', {
        action: 'fix_grammar',
        selectedText: 'Me has error',
      });

      expect(response).toContain('Corrected');
    });

    it('should generate generic mock response for regular prompts', async () => {
      const response = await copilotService.sendMessage('mock-session', 'What is Kubernetes?');

      expect(response).toContain('Mock Response');
      expect(response).toContain('Copilot SDK is not available');
    });

    it('should include context in response when provided', async () => {
      const response = await copilotService.sendMessage('mock-session', 'Analyze this', {
        pageUrl: 'https://example.com',
        pageTitle: 'Example Page',
        selectedText: 'Some selected text',
      });

      expect(response).toBeDefined();
      expect(typeof response).toBe('string');
    });
  });

  describe('streaming', () => {
    beforeEach(async () => {
      await copilotService.initialize();
      await copilotService.createCopilotSession('stream-session', 'devops', 'gpt-5-mini');
    });

    it('should stream mock response with events', async () => {
      const events: TestStreamEvent[] = [];

      await copilotService.streamMessage('stream-session', 'Hello', undefined, (event) =>
        events.push({ type: event.type, data: event.data as TestStreamEvent['data'] })
      );

      // Should receive delta events and final message
      expect(events.length).toBeGreaterThan(0);

      const deltaEvents = events.filter((e) => e.type === 'assistant.message_delta');
      const messageEvent = events.find((e) => e.type === 'assistant.message');
      const idleEvent = events.find((e) => e.type === 'session.idle');

      expect(deltaEvents.length).toBeGreaterThan(0);
      expect(messageEvent).toBeDefined();
      expect(idleEvent).toBeDefined();
    });

    it('should include selected text context in streaming', async () => {
      const events: TestStreamEvent[] = [];

      await copilotService.streamMessage(
        'stream-session',
        'Explain',
        { action: 'explain', selectedText: 'test code' },
        (event) => events.push({ type: event.type, data: event.data as TestStreamEvent['data'] })
      );

      const messageEvent = events.find((e) => e.type === 'assistant.message');
      expect(messageEvent?.data.content).toContain('Explanation');
    });

    it('should reject when SDK stream send fails (no silent unhandled rejection)', async () => {
      const send = vi.fn().mockRejectedValue(new Error('Mock send failure'));
      const on = vi.fn();
      const serviceWithStreamingInternals = copilotService as unknown as {
        mockMode: boolean;
        sessions: Map<
          string,
          {
            sessionId: string;
            session: { send: typeof send; on: typeof on };
            type: 'general';
          }
        >;
      };

      serviceWithStreamingInternals.mockMode = false;
      serviceWithStreamingInternals.sessions.set('real-stream-session', {
        sessionId: 'real-stream-session',
        session: { send, on },
        type: 'general',
      });

      await expect(
        copilotService.streamMessage('real-stream-session', 'Trigger stream', undefined, vi.fn())
      ).rejects.toThrow('Mock send failure');
    });
  });

  describe('abort and cleanup', () => {
    beforeEach(async () => {
      await copilotService.initialize();
    });

    it('should abort request without error in mock mode', async () => {
      await copilotService.createCopilotSession('abort-session', 'devops', 'gpt-5-mini');

      // Should not throw
      await copilotService.abortRequest('abort-session');
    });

    it('should abort non-existent session without error', async () => {
      // Should not throw
      await copilotService.abortRequest('non-existent');
    });

    it('should shutdown cleanly', async () => {
      await copilotService.createCopilotSession('shutdown-session', 'devops', 'gpt-5-mini');

      // Should not throw
      await copilotService.shutdown();

      expect(copilotService.isReady()).toBe(false);
    });
  });

  describe('session types', () => {
    beforeEach(async () => {
      await copilotService.initialize();
    });

    it('should support all session types', async () => {
      const types = ['devops', 'writing', 'development', 'general'] as const;

      for (const type of types) {
        await copilotService.createCopilotSession(`session-${type}`, type, 'gpt-5-mini');

        const response = await copilotService.sendMessage(`session-${type}`, 'Test message');

        expect(response).toBeDefined();
        expect(typeof response).toBe('string');
      }
    });
  });
});
