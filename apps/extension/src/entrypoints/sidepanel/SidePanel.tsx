import type {
  CopilotAuthStatus,
  CopilotQuotaStatus,
  ImagePayload,
  MessageContext,
  ModelInfo,
  QuickAction,
  ReasoningEffort,
  Session,
} from '@devmentorai/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatView } from '../../components/ChatView';
import { Header } from '../../components/Header';
import { HelpModal } from '../../components/HelpModal';
import { ModelSwitchModal } from '../../components/ModelSwitchModal';
import { NewSessionModal } from '../../components/NewSessionModal';
import { PageContextModal } from '../../components/PageContextModal';
import { SessionSelector } from '../../components/SessionSelector';
import { UpdateBanner } from '../../components/UpdateBanner';
import { useBackendConnection } from '../../hooks/useBackendConnection';
import { useChat } from '../../hooks/useChat';
import { useContextExtraction } from '../../hooks/useContextExtraction';
import { useSessions } from '../../hooks/useSessions';
import { useSettings } from '../../hooks/useSettings';
import { useUpdateChecker } from '../../hooks/useUpdateChecker';
import { ApiClient } from '../../services/api-client';
import { SESSION_MESSAGES_UPDATED } from '../../services/writing-assistant-session';

// Extend QuickAction to include tone variations
type ExtendedAction = QuickAction | `rewrite_${string}` | 'chat';
type PendingAction = {
  action: ExtendedAction;
  selectedText: string;
  pageUrl?: string;
  pageTitle?: string;
};

export function SidePanel() {
  const apiClient = ApiClient.getInstance();

  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false); // D.2
  const [showPageContextModal, setShowPageContextModal] = useState(false); // D.1
  const [showModelSwitchModal, setShowModelSwitchModal] = useState(false);
  const [showScreenshotConfirm, setShowScreenshotConfirm] = useState(false);
  const [contextModeEnabled, setContextModeEnabled] = useState(false);
  const [, setAvailableModels] = useState<ModelInfo[]>([]);
  const [authStatus, setAuthStatus] = useState<CopilotAuthStatus | null>(null);
  const [quotaStatus, setQuotaStatus] = useState<CopilotQuotaStatus | null>(null);
  const [isChangingModel, setIsChangingModel] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // Ref to ChatView's addImage function (passed via callback)
  const addImageToChatRef = useRef<
    ((dataUrl: string, source: 'screenshot') => Promise<void>) | null
  >(null);

  // B.1 - Apply theme via settings hook
  const { settings } = useSettings();

  const { updateState, dismissBadge } = useUpdateChecker();

  const { status: connectionStatus, error: connectionError } = useBackendConnection();
  const {
    sessions,
    activeSession,
    isLoading: sessionsLoading,
    createSession,
    selectSession,
    deleteSession,
    refreshSessions,
  } = useSessions({ connectionStatus });

  const { messages, isStreaming, isSending, sendMessage, abortMessage } = useChat(
    activeSession?.id
  );

  useEffect(() => {
    const handleMessage = (message: { type?: string }) => {
      if (message.type === SESSION_MESSAGES_UPDATED) {
        void refreshSessions({ silent: true }).catch((error) => {
          console.error('[SidePanel] Failed to refresh sessions after quick action:', error);
        });
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, [refreshSessions]);

  // Context extraction hook
  const {
    extractedContext,
    platform,
    isExtracting: isExtractingContext,
    extractContext,
    clearContext,
    errorCount,
    captureVisibleTabScreenshot,
  } = useContextExtraction();

  useEffect(() => {
    if (connectionStatus !== 'connected') {
      setAuthStatus(null);
      setQuotaStatus(null);
      setAvailableModels([]);
      return;
    }

    let cancelled = false;

    const loadSidebarData = async () => {
      try {
        const [modelsResponse, authResponse, quotaResponse] = await Promise.all([
          apiClient.getModels(),
          apiClient.getAccountAuth(),
          apiClient.getAccountQuota(),
        ]);

        if (cancelled) return;

        if (modelsResponse.success && modelsResponse.data) {
          setAvailableModels(modelsResponse.data.models);
        }

        if (authResponse.success && authResponse.data) {
          setAuthStatus(authResponse.data);
        }

        if (quotaResponse.success && quotaResponse.data) {
          setQuotaStatus(quotaResponse.data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error('[SidePanel] Failed to load models/auth/quota:', error);
        }
      }
    };

    loadSidebarData();

    return () => {
      cancelled = true;
    };
  }, [connectionStatus, apiClient]);

  // Check for pending actions from context menu
  useEffect(() => {
    const checkPendingAction = async () => {
      try {
        const response = (await chrome.runtime.sendMessage({
          type: 'GET_PENDING_ACTION',
        })) as {
          action?: ExtendedAction;
          selectedText?: string;
          pageUrl?: string;
          pageTitle?: string;
        } | null;
        if (response?.action && response.selectedText) {
          setPendingAction({
            action: response.action,
            selectedText: response.selectedText,
            pageUrl: response.pageUrl,
            pageTitle: response.pageTitle,
          });
        }
      } catch (error) {
        console.error('[SidePanel] Failed to get pending action:', error);
      }
    };

    checkPendingAction();

    // Also listen for storage changes (for quick actions from toolbar)
    const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.pendingAction?.newValue) {
        setPendingAction(changes.pendingAction.newValue as PendingAction);
        chrome.storage.local.remove('pendingAction');
      }
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  // Process pending action when we have an active session
  useEffect(() => {
    console.log('[SidePanel] Checking pending action:', {
      hasPendingAction: !!pendingAction,
      hasActiveSession: !!activeSession,
      connectionStatus,
      pendingAction: pendingAction?.action,
    });

    if (pendingAction && activeSession && connectionStatus === 'connected') {
      console.log('[SidePanel] Processing pending action:', pendingAction.action);

      const context: MessageContext = {
        selectedText: pendingAction.selectedText,
        pageUrl: pendingAction.pageUrl,
        pageTitle: pendingAction.pageTitle,
        action: pendingAction.action.startsWith('rewrite_')
          ? 'rewrite'
          : (pendingAction.action as QuickAction),
      };

      // Get target language name for translation (B.3)
      const getLanguageName = (code: string) => {
        const languages: Record<string, string> = {
          en: 'English',
          es: 'Spanish',
          fr: 'French',
          de: 'German',
          pt: 'Portuguese',
          it: 'Italian',
          ja: 'Japanese',
          zh: 'Chinese',
          ko: 'Korean',
          ru: 'Russian',
        };
        return languages[code] || 'English';
      };
      const targetLanguage = getLanguageName(settings.translationLanguage);

      // Build prompt based on action
      let prompt: string;

      if (pendingAction.action === 'chat') {
        // Just open chat with context, user will type
        console.log('[SidePanel] Chat action, clearing pending');
        setPendingAction(null);
        return;
      }

      if (pendingAction.action.startsWith('rewrite_')) {
        const tone = pendingAction.action.replace('rewrite_', '');
        prompt = `Rewrite the following text in a ${tone} tone:\n\n${pendingAction.selectedText}`;
      } else {
        const actionPrompts: Record<QuickAction, string> = {
          explain: 'Explain the following:\n\n',
          translate: `Translate the following to ${targetLanguage}:\n\n`,
          rewrite: 'Rewrite the following for clarity and improved style:\n\n',
          fix_grammar: 'Fix the grammar and spelling in the following:\n\n',
          summarize: 'Summarize the following:\n\n',
          expand: 'Expand on the following with more details:\n\n',
          analyze_config:
            'Analyze the following configuration for best practices and potential issues:\n\n',
          diagnose_error: 'Diagnose the following error and suggest solutions:\n\n',
        };
        prompt = actionPrompts[pendingAction.action as QuickAction] + pendingAction.selectedText;
      }

      console.log('[SidePanel] Sending message with prompt length:', prompt.length);
      sendMessage(prompt, context);
      setPendingAction(null);
    }
  }, [pendingAction, activeSession, connectionStatus, sendMessage, settings.translationLanguage]);

  const handleSendMessage = useCallback(
    async (content: string, useContext?: boolean, images?: ImagePayload[]) => {
      if (useContext && activeSession?.id) {
        // Extract context and send with full context payload
        console.log('[SidePanel] Context mode enabled, extracting context...');
        const aggregatedContext = await extractContext(activeSession.id, content);

        if (aggregatedContext) {
          console.log('[SidePanel] Context extracted, sending with full context');
          sendMessage(content, {
            fullContext: aggregatedContext,
            useContextAwareMode: true,
            images,
          });
        } else {
          // Fallback to regular send if context extraction fails
          console.log('[SidePanel] Context extraction failed, sending without context');
          sendMessage(content, { images });
        }
      } else {
        sendMessage(content, { images });
      }
    },
    [sendMessage, extractContext, activeSession?.id]
  );

  // Handle screenshot capture for context mode
  const handleScreenshotForContextMode = useCallback(async () => {
    if (!addImageToChatRef.current) return;

    const dataUrl = await captureVisibleTabScreenshot();
    if (dataUrl) {
      await addImageToChatRef.current(dataUrl, 'screenshot');
    }
  }, [captureVisibleTabScreenshot]);

  const handleCaptureScreenshot = useCallback(
    async (_mode: 'visible') => {
      return captureVisibleTabScreenshot();
    },
    [captureVisibleTabScreenshot]
  );

  // Toggle context mode and extract context if enabling
  const handleToggleContextMode = useCallback(async () => {
    const newState = !contextModeEnabled;
    setContextModeEnabled(newState);

    if (newState && activeSession?.id) {
      // Extract context when enabling
      await extractContext(activeSession.id);

      // Handle screenshot based on behavior setting
      if (settings.screenshotBehavior === 'auto') {
        // Auto-capture screenshot
        await handleScreenshotForContextMode();
      } else if (settings.screenshotBehavior === 'ask') {
        // Show confirmation dialog
        setShowScreenshotConfirm(true);
      }
    } else {
      // Clear context when disabling
      clearContext();
    }
  }, [
    contextModeEnabled,
    activeSession?.id,
    extractContext,
    clearContext,
    settings.screenshotBehavior,
    handleScreenshotForContextMode,
  ]);

  // Handle screenshot confirm response
  const handleScreenshotConfirmResponse = useCallback(
    async (include: boolean) => {
      setShowScreenshotConfirm(false);
      if (include) {
        await handleScreenshotForContextMode();
      }
    },
    [handleScreenshotForContextMode]
  );

  const handleNewSession = useCallback(
    async (
      name: string,
      type: Session['type'],
      model?: string,
      reasoningEffort?: ReasoningEffort
    ) => {
      await createSession(name, type, model, reasoningEffort);
      setShowNewSessionModal(false);
    },
    [createSession]
  );

  // Model switching - now opens modal for SDK v0.2.x setModel with reasoning effort
  const canChangeSessionModel = true; // Allow changing model anytime with new SDK

  const handleChangeSessionModel = useCallback(() => {
    if (!activeSession?.id) return;
    setShowModelSwitchModal(true);
  }, [activeSession?.id]);

  const handleModelSwitched = useCallback(async () => {
    setShowModelSwitchModal(false);
    if (activeSession?.id) {
      setIsChangingModel(true);
      try {
        await refreshSessions();
      } catch (error) {
        console.error('[SidePanel] Failed to refresh sessions after model switch:', error);
      } finally {
        setIsChangingModel(false);
      }
    }
  }, [activeSession?.id, refreshSessions]);

  // D.1 - Handle using page context in chat
  const handleUsePageContext = useCallback(
    (context: { url: string; title: string; selectedText?: string }) => {
      const contextText = context.selectedText
        ? `About this page (${context.title}):\nURL: ${context.url}\n\nSelected text:\n"${context.selectedText}"\n\n`
        : `About this page (${context.title}):\nURL: ${context.url}\n\n`;

      // Set as pending text for the chat input
      setPendingAction({
        action: 'chat',
        selectedText: contextText,
        pageUrl: context.url,
        pageTitle: context.title,
      });
    },
    []
  );

  // Show loading state
  if (sessionsLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      <Header
        connectionStatus={connectionStatus}
        authStatus={authStatus}
        quotaStatus={quotaStatus}
        onNewSession={() => setShowNewSessionModal(true)}
        onOpenSettings={() => chrome.runtime.openOptionsPage()}
        onOpenHelp={() => setShowHelpModal(true)}
        onViewPage={() => setShowPageContextModal(true)}
      />

      {connectionStatus === 'connected' && authStatus && !authStatus.isAuthenticated && (
        <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            {authStatus.reason || (
              <>
                Copilot login required. Run <code className="font-mono">copilot login</code> and
                restart backend.
              </>
            )}
          </p>
        </div>
      )}

      <UpdateBanner
        extensionUpdate={updateState?.extension || null}
        backendUpdate={updateState?.backend || null}
        onDismiss={dismissBadge}
      />

      {connectionError && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
          <p className="text-sm text-red-600 dark:text-red-400">{connectionError}</p>
        </div>
      )}

      <SessionSelector
        sessions={sessions}
        activeSessionId={activeSession?.id}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
        onChangeModel={canChangeSessionModel ? handleChangeSessionModel : undefined}
        canChangeModel={
          canChangeSessionModel &&
          connectionStatus === 'connected' &&
          !isStreaming &&
          !isChangingModel
        }
      />

      <ChatView
        session={activeSession}
        messages={messages}
        isStreaming={isStreaming}
        isSending={isSending}
        onSendMessage={handleSendMessage}
        onAbort={abortMessage}
        disabled={connectionStatus !== 'connected' || isChangingModel}
        pendingText={pendingAction?.action === 'chat' ? pendingAction.selectedText : undefined}
        // Context-aware mode props
        contextEnabled={contextModeEnabled}
        onToggleContext={handleToggleContextMode}
        isExtractingContext={isExtractingContext}
        extractedContext={extractedContext}
        platform={platform}
        errorCount={errorCount}
        // Image attachment props
        imageAttachmentsEnabled={settings.imageAttachmentsEnabled}
        onCaptureScreenshot={handleCaptureScreenshot}
        onRegisterAddImage={(fn) => {
          addImageToChatRef.current = fn;
        }}
      />

      {showNewSessionModal && (
        <NewSessionModal
          onClose={() => setShowNewSessionModal(false)}
          onSubmit={handleNewSession}
        />
      )}

      {showHelpModal && <HelpModal onClose={() => setShowHelpModal(false)} />}

      {showPageContextModal && (
        <PageContextModal
          onClose={() => setShowPageContextModal(false)}
          onUseInChat={handleUsePageContext}
        />
      )}

      {showModelSwitchModal && activeSession && (
        <ModelSwitchModal
          session={activeSession}
          onClose={() => setShowModelSwitchModal(false)}
          onModelSwitched={handleModelSwitched}
        />
      )}

      {/* Screenshot confirmation modal */}
      {showScreenshotConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 mx-4 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Include Screenshot?
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Would you like to capture a screenshot of the current page to include with your
              message? <span className="text-xs">(you can change this behavior in settings)</span>
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => handleScreenshotConfirmResponse(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                No, thanks
              </button>
              <button
                type="button"
                onClick={() => handleScreenshotConfirmResponse(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
              >
                Yes, capture
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
