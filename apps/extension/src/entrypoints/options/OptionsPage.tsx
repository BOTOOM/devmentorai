import { API_ENDPOINTS } from '@devmentorai/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeQuickActionModel } from '../../constants/models';
import {
  AVAILABLE_LANGUAGES,
  DEFAULT_SETTINGS,
  type Settings,
  useSettings,
} from '../../hooks/useSettings';
import { useUpdateChecker } from '../../hooks/useUpdateChecker';
import { getNativeTransport } from '../../services/communication';
import {
  type QuickActionModelOption,
  getQuickActionModelState,
} from '../../services/model-catalog';
import { EXTENSION_VERSION } from '../../version.js';

const SETTINGS_SECTIONS = [
  ['backend-connection', 'Connection'],
  ['appearance', 'Appearance'],
  ['behavior', 'Behavior'],
  ['images-screenshots', 'Images'],
  ['advanced', 'Advanced'],
  ['assistant-personality', 'Personality'],
  ['quick-actions', 'Quick Actions'],
  ['support-help', 'Support'],
] as const;

export function OptionsPage() {
  const { settings, isLoaded, saveAllSettings } = useSettings();
  const { updateState, isChecking, hasAnyUpdate, checkNow } = useUpdateChecker();
  const [localSettings, setLocalSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [quickActionModelOptions, setQuickActionModelOptions] = useState<QuickActionModelOption[]>(
    []
  );
  const [quickActionModelStatus, setQuickActionModelStatus] = useState(
    'Using built-in model fallback.'
  );
  const [saved, setSaved] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>(
    'checking'
  );
  const healthCheckRunRef = useRef(0);

  const backendStatusClassByState: Record<typeof backendStatus, string> = {
    connected: 'bg-green-500',
    disconnected: 'bg-red-500',
    checking: 'bg-yellow-500 animate-pulse',
  };

  const backendStatusLabelByState: Record<typeof backendStatus, string> = {
    connected: 'Connected',
    disconnected: 'Disconnected',
    checking: 'Checking...',
  };

  const screenshotBehaviorDescriptionByState: Record<Settings['screenshotBehavior'], string> = {
    disabled: 'Manual screenshots remain available; no automatic captures',
    ask: 'Manual screenshots anytime; ask before automatic context captures',
    auto: 'Manual screenshots anytime; capture automatically with context mode',
  };

  const textReplacementDescriptionByState: Record<Settings['textReplacementBehavior'], string> = {
    ask: 'Show Replace/Copy options after AI response',
    auto: 'Automatically replace text in editable fields',
    never: 'Only copy AI results to clipboard (no replacement)',
  };

  // Sync local settings with loaded settings
  useEffect(() => {
    if (isLoaded) {
      setLocalSettings(settings);
    }
  }, [settings, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    let cancelled = false;

    const loadQuickActionModels = async () => {
      const modelState = await getQuickActionModelState();

      if (cancelled) {
        return;
      }

      setQuickActionModelOptions(modelState.options);
      setQuickActionModelStatus(modelState.statusMessage);

      const selectedModelAvailable = modelState.options.some(
        (option) => option.value === settings.quickActionModel
      );

      if (!selectedModelAvailable && modelState.options[0]) {
        setLocalSettings((prev) => ({
          ...prev,
          quickActionModel: modelState.options[0].value,
        }));
      }
    };

    void loadQuickActionModels();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, settings.quickActionModel]);

  const checkBackendConnection = useCallback(async () => {
    const run = ++healthCheckRunRef.current;
    try {
      if (localSettings.communicationMode === 'native') {
        const response = await getNativeTransport().request<{ success?: boolean }>(
          'GET',
          API_ENDPOINTS.HEALTH
        );
        if (run === healthCheckRunRef.current) {
          setBackendStatus(
            response.status === 200 && response.data.success ? 'connected' : 'disconnected'
          );
        }
        return;
      }

      const response = await fetch(`${localSettings.backendUrl}${API_ENDPOINTS.HEALTH}`);
      const data = await response.json();
      if (run === healthCheckRunRef.current) {
        setBackendStatus(response.ok && data.success ? 'connected' : 'disconnected');
      }
    } catch {
      if (run === healthCheckRunRef.current) {
        setBackendStatus('disconnected');
      }
    }
  }, [localSettings.backendUrl, localSettings.communicationMode]);

  useEffect(() => {
    if (isLoaded) {
      void checkBackendConnection();
    }
  }, [checkBackendConnection, isLoaded]);

  const saveSettings = async () => {
    const normalizedSettings = {
      ...localSettings,
      quickActionModel: normalizeQuickActionModel(localSettings.quickActionModel),
    };
    setLocalSettings(normalizedSettings);
    await saveAllSettings(normalizedSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const updateLocalSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }));

    // Apply theme immediately when changed (don't wait for Save)
    if (key === 'theme') {
      applyTheme(value as Settings['theme']);
      // Also save to storage immediately so other contexts can react
      chrome.storage.local.set({ theme: value });
    }
  };

  // Helper function to apply theme (same as in useSettings)
  const applyTheme = (theme: Settings['theme']) => {
    const root = document.documentElement;
    if (theme === 'system') {
      const prefersDark = globalThis.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 dark:border-primary-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-600 shadow-lg shadow-primary-600/20 flex items-center justify-center">
              <span className="text-sm font-black text-white">DM</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">DevMentorAI</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Settings</p>
            </div>
          </div>
        </div>

        <nav
          className="sticky top-0 z-10 -mx-4 mb-5 overflow-x-auto border-b border-gray-200 bg-gray-50/95 px-4 py-2 backdrop-blur dark:border-gray-800 dark:bg-gray-900/95"
          aria-label="Settings sections"
        >
          <div className="flex min-w-max items-center gap-1.5">
            {SETTINGS_SECTIONS.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-white hover:text-primary-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-primary-400"
              >
                {label}
              </a>
            ))}
          </div>
        </nav>

        {/* Backend Status */}
        <div id="backend-connection" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Backend Connection
          </h2>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${backendStatusClassByState[backendStatus]}`} />
              <span className="text-gray-700 dark:text-gray-300">
                {backendStatusLabelByState[backendStatus]}
              </span>
            </div>
            <button
              type="button"
              onClick={checkBackendConnection}
              className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              Test Connection
            </button>
          </div>

          <div className="mt-4">
            <label
              htmlFor="backend-url"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Backend URL
            </label>
            <input
              id="backend-url"
              type="text"
              value={localSettings.backendUrl}
              onChange={(e) => updateLocalSetting('backendUrl', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="http://localhost:3847"
            />
          </div>
        </div>

        {/* Appearance */}
        <div id="appearance" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Appearance</h2>

          <div className="space-y-4">
            <div>
              <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Theme
              </p>
              <div className="flex gap-2">
                {(['light', 'dark', 'system'] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    onClick={() => updateLocalSetting('theme', theme)}
                    className={`flex-1 py-2 px-4 rounded-xl border transition-colors ${
                      localSettings.theme === theme
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {theme === 'light' && 'Light'}
                    {theme === 'dark' && 'Dark'}
                    {theme === 'system' && 'System'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="interface-language"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Interface Language
              </label>
              <select
                id="interface-language"
                value={localSettings.language}
                onChange={(e) => updateLocalSetting('language', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {AVAILABLE_LANGUAGES.filter((l) => ['en', 'es'].includes(l.code)).map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Chrome extensions use the browser's language setting. To change the UI language, go
                to Chrome Settings → Languages and set your preferred language as default.
              </p>
            </div>

            {/* Smart Translation Languages */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  Smart Translation
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                  Translation automatically adapts based on context: translates to your native
                  language when reading, and to your target language when writing in editable
                  fields.
                </p>
              </div>

              {/* Native Language - for reading/understanding */}
              <div>
                <label
                  htmlFor="native-language"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Native Language (for reading)
                </label>
                <select
                  id="native-language"
                  value={localSettings.translationLanguage}
                  onChange={(e) => updateLocalSetting('translationLanguage', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  {AVAILABLE_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  When you select text to read (non-editable), it translates to this language
                </p>
              </div>

              {/* Target Language - for writing/output */}
              <div>
                <label
                  htmlFor="target-language"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Target Language (for writing)
                </label>
                <select
                  id="target-language"
                  value={localSettings.targetTranslationLanguage}
                  onChange={(e) => updateLocalSetting('targetTranslationLanguage', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  {AVAILABLE_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  When you select text in an editable field, it translates to this language for
                  replacement
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Behavior */}
        <div id="behavior" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Behavior</h2>

          <div className="space-y-4">
            {/* <label className="flex items-center justify-between cursor-pointer">
              <div>
                <span className="text-gray-700 dark:text-gray-300">Floating Bubble</span>
                <p className="text-sm text-gray-500 dark:text-gray-400">Show floating bubble on all pages</p>
              </div>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={localSettings.floatingBubbleEnabled}
                  onChange={(e) => updateLocalSetting('floatingBubbleEnabled', e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-11 h-6 rounded-full transition-colors ${
                  localSettings.floatingBubbleEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                }`}>
                  <div className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                    localSettings.floatingBubbleEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  } mt-0.5`} />
                </div>
              </div>
            </label> */}

            <div className="flex items-center justify-between">
              <div>
                <label
                  htmlFor="selection-toolbar-toggle"
                  className="text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  Selection Toolbar
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Show toolbar when selecting text
                </p>
              </div>
              <div className="relative">
                <input
                  id="selection-toolbar-toggle"
                  type="checkbox"
                  checked={localSettings.showSelectionToolbar}
                  onChange={(e) => updateLocalSetting('showSelectionToolbar', e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors ${
                    localSettings.showSelectionToolbar
                      ? 'bg-primary-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                      localSettings.showSelectionToolbar ? 'translate-x-5' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="default-session-type"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Default Session Type
              </label>
              <select
                id="default-session-type"
                value={localSettings.defaultSessionType}
                onChange={(e) =>
                  updateLocalSetting(
                    'defaultSessionType',
                    e.target.value as Settings['defaultSessionType']
                  )
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="devops">DevOps Mentor</option>
                <option value="writing">Writing Assistant</option>
                <option value="development">Development Helper</option>
                <option value="general">General Assistant</option>
              </select>
            </div>
          </div>
        </div>

        {/* Image & Screenshots */}
        <div id="images-screenshots" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Images & Screenshots
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label
                  htmlFor="image-attachments-toggle"
                  className="text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  Image Attachments
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Allow pasting and dragging images into chat
                </p>
              </div>
              <div className="relative">
                <input
                  id="image-attachments-toggle"
                  type="checkbox"
                  checked={localSettings.imageAttachmentsEnabled}
                  onChange={(e) => updateLocalSetting('imageAttachmentsEnabled', e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors ${
                    localSettings.imageAttachmentsEnabled
                      ? 'bg-primary-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                      localSettings.imageAttachmentsEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </div>

            <div>
              <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Screenshot Behavior (Context Mode)
              </p>
              <div className="flex gap-2">
                {(['disabled', 'ask', 'auto'] as const).map((behavior) => (
                  <button
                    key={behavior}
                    type="button"
                    onClick={() => updateLocalSetting('screenshotBehavior', behavior)}
                    className={`flex-1 py-2 px-3 rounded-xl border transition-colors text-sm ${
                      localSettings.screenshotBehavior === behavior
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {behavior === 'disabled' && 'Disabled'}
                    {behavior === 'ask' && 'Ask'}
                    {behavior === 'auto' && 'Auto'}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {screenshotBehaviorDescriptionByState[localSettings.screenshotBehavior]}
              </p>
            </div>
          </div>
        </div>

        {/* Advanced Settings - C.3 */}
        <div id="advanced" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Advanced</h2>

          <div className="space-y-4">
            <div>
              <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Communication Mode
              </p>
              <div className="flex gap-2">
                {(['http', 'native'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => updateLocalSetting('communicationMode', mode)}
                    className={`flex-1 py-2 px-4 rounded-xl border transition-colors ${
                      localSettings.communicationMode === mode
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {mode === 'http' && 'HTTP Server'}
                    {mode === 'native' && 'Native Messaging'}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {localSettings.communicationMode === 'http'
                  ? 'Uses local HTTP server (requires backend running)'
                  : 'Uses Native Messaging (requires native host installed)'}
              </p>
            </div>
          </div>
        </div>

        {/* AI Assistant Personality */}
        <div id="assistant-personality" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            AI Assistant Personality
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="assistant-tone"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Assistant Tone
              </label>
              <select
                id="assistant-tone"
                value={localSettings.assistantTone}
                onChange={(e) =>
                  updateLocalSetting('assistantTone', e.target.value as Settings['assistantTone'])
                }
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="balanced">Balanced (Default)</option>
                <option value="concise">Concise & Direct</option>
                <option value="friendly">Friendly & Approachable</option>
                <option value="professional">Professional & Formal</option>
                <option value="technical">Technical & Detailed</option>
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                How DevMentorAI communicates with you across all sessions
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div>
                <label
                  htmlFor="explain-tradeoffs"
                  className="text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  Always explain pros and cons
                </label>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  DevMentorAI will automatically explain tradeoffs in recommendations
                </p>
              </div>
              <div className="relative">
                <input
                  id="explain-tradeoffs"
                  type="checkbox"
                  checked={localSettings.explainTradeoffs}
                  onChange={(e) => updateLocalSetting('explainTradeoffs', e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`w-11 h-6 rounded-full transition-colors ${
                    localSettings.explainTradeoffs
                      ? 'bg-primary-500'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform ${
                      localSettings.explainTradeoffs ? 'translate-x-5' : 'translate-x-0.5'
                    } mt-0.5`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div id="quick-actions" className="card mb-5 scroll-mt-20 p-5">
          <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
            Quick Actions
          </h2>

          <div className="space-y-4">
            <div>
              <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Text Replacement Behavior
              </p>
              <div className="flex gap-2">
                {(['ask', 'auto', 'never'] as const).map((behavior) => (
                  <button
                    key={behavior}
                    type="button"
                    onClick={() => updateLocalSetting('textReplacementBehavior', behavior)}
                    className={`flex-1 py-2 px-3 rounded-xl border transition-colors text-sm ${
                      localSettings.textReplacementBehavior === behavior
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                        : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-400'
                    }`}
                  >
                    {behavior === 'ask' && 'Ask'}
                    {behavior === 'auto' && 'Auto'}
                    {behavior === 'never' && 'Copy Only'}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {textReplacementDescriptionByState[localSettings.textReplacementBehavior]}
              </p>
            </div>

            <div>
              <label
                htmlFor="quick-action-model"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
              >
                Quick Action Model
              </label>
              <select
                id="quick-action-model"
                value={localSettings.quickActionModel}
                onChange={(e) => updateLocalSetting('quickActionModel', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {quickActionModelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                    {option.recommended ? ' · Fast' : ''}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Model used for quick actions like grammar fix, rewrite, translate.{' '}
                {quickActionModelStatus}
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="sticky bottom-4 z-20 mt-6 flex items-center justify-end gap-3 rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-lg backdrop-blur dark:border-gray-700 dark:bg-gray-900/90">
          {saved && (
            <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
              Settings saved
            </span>
          )}
          <button type="button" onClick={saveSettings} className="btn-primary shadow-xs">
            Save Settings
          </button>
        </div>

        {/* Support & Help */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div id="support-help" className="card mb-5 scroll-mt-20 p-5">
            <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
              Support & Help
            </h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Having issues or found a bug? We'd love to hear from you!
                </p>

                <a
                  href="https://github.com/BOTOOM/devmentorai/issues/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2 shadow-xs"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <title>GitHub</title>
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  Report an Issue
                </a>

                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-1">
                    Quick Tips
                  </p>
                  <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1 ml-4">
                    <li>• Check if the backend server is running</li>
                    <li>• Verify your GitHub Copilot CLI is logged in</li>
                    <li>• Try refreshing the extension or browser</li>
                    <li>• Include error messages in your report</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* About & Updates */}
          <div id="about-updates" className="card mb-5 scroll-mt-20 p-5">
            <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
              About & Updates
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700 dark:text-gray-300">Extension version</span>
                <span className="text-sm font-mono text-gray-900 dark:text-white">
                  {EXTENSION_VERSION}
                </span>
              </div>

              {updateState?.backend && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700 dark:text-gray-300">Backend version</span>
                  <span className="text-sm font-mono text-gray-900 dark:text-white">
                    {updateState.backend.currentVersion}
                  </span>
                </div>
              )}

              {updateState?.extension?.hasUpdate && (
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <p className="text-sm text-amber-800 dark:text-amber-300">
                    Extension v{updateState.extension.latestVersion} is rolling out through your
                    browser store. No manual download is needed.
                  </p>
                  <a
                    href={updateState.extension.releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-amber-600 dark:text-amber-400 underline hover:text-amber-500"
                  >
                    See what changed
                  </a>
                </div>
              )}

              {updateState?.backend?.hasUpdate && (
                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                  <p className="text-sm text-amber-800 dark:text-amber-300">
                    Backend v{updateState.backend.latestVersion} is available
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 font-mono">
                    npx devmentorai-server@latest
                  </p>
                </div>
              )}

              {!hasAnyUpdate && updateState && (
                <p className="text-sm text-green-600 dark:text-green-400">
                  Everything is up to date
                </p>
              )}

              <button
                type="button"
                onClick={checkNow}
                disabled={isChecking}
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50"
              >
                {isChecking ? 'Checking...' : 'Check for updates'}
              </button>

              {updateState?.lastChecked && (
                <p className="text-xs text-gray-400">
                  Last checked: {new Date(updateState.lastChecked).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            DevMentorAI v{EXTENSION_VERSION} • Powered by GitHub Copilot
          </p>
        </div>
      </div>
    </div>
  );
}
