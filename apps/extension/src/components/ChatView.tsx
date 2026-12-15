import type {
  ContextPayload,
  ImagePayload,
  Message,
  PlatformDetection,
  Session,
} from '@devmentorai/shared';
import {
  AlertTriangle,
  Brain,
  Camera,
  Globe,
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  Square,
  Upload,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAutoResizeTextarea } from '../hooks/useAutoResizeTextarea';
import { useImageAttachments } from '../hooks/useImageAttachments';
import { cn } from '../lib/utils';
import { ImageAttachmentZone } from './ImageAttachmentZone';
import { MessageBubble } from './MessageBubble';

interface ChatViewProps {
  session: Session | null;
  messages: Message[];
  isStreaming: boolean;
  isSending?: boolean;
  onSendMessage: (content: string, useContext?: boolean, images?: ImagePayload[]) => void;
  onAbort: () => void;
  disabled?: boolean;
  pendingText?: string;
  // Context-aware mode props
  contextEnabled?: boolean;
  onToggleContext?: () => void;
  isExtractingContext?: boolean;
  extractedContext?: ContextPayload | null;
  platform?: PlatformDetection | null;
  errorCount?: number;
  // Image attachment props
  imageAttachmentsEnabled?: boolean;
  onCaptureScreenshot?: (mode: 'visible') => Promise<string | null>;
  /** Callback to register the addImage function for external use */
  onRegisterAddImage?: (addImage: (dataUrl: string, source: 'screenshot') => Promise<void>) => void;
}

export function ChatView({
  session,
  messages,
  isStreaming,
  isSending = false,
  onSendMessage,
  onAbort,
  disabled = false,
  pendingText,
  // Context-aware mode
  contextEnabled = false,
  onToggleContext,
  isExtractingContext = false,
  extractedContext,
  platform,
  errorCount = 0,
  // Image attachments
  imageAttachmentsEnabled = true,
  onCaptureScreenshot,
  onRegisterAddImage,
}: Readonly<ChatViewProps>) {
  const [input, setInput] = useState('');
  const [showContextPreview, setShowContextPreview] = useState(false);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const cursorSelectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });
  const pendingCursorPositionRef = useRef<number | null>(null);

  // Image attachments hook
  const {
    images,
    isAtLimit,
    remainingSlots,
    addImage,
    removeImage,
    clearImages,
    getImagesForSend,
    handlePaste,
    handleDrop,
    lastError,
    clearError,
  } = useImageAttachments();

  // Auto-grow the input up to a max height, then scroll internally.
  useAutoResizeTextarea(inputRef, { minHeight: 44, maxHeight: 128 });

  const lastMessage = messages.at(-1);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (lastMessage) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [lastMessage]);

  // Focus input when session changes
  useEffect(() => {
    if (session && !disabled) {
      inputRef.current?.focus();
    }
  }, [session, disabled]);

  // Register addImage function for external use (e.g., context mode screenshot)
  useEffect(() => {
    if (onRegisterAddImage) {
      const addImageWrapper = async (dataUrl: string, source: 'screenshot') => {
        await addImage(dataUrl, source);
      };
      onRegisterAddImage(addImageWrapper);
    }
  }, [onRegisterAddImage, addImage]);

  const updateCursorSelection = useCallback((textarea: HTMLTextAreaElement | null) => {
    if (!textarea) return;

    cursorSelectionRef.current = {
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    };
  }, []);

  // Insert pending text when provided (without replacing existing draft)
  useEffect(() => {
    if (pendingText) {
      const maxLength = 50000;
      setInput((prev) => {
        const textToInsert =
          pendingText.length > maxLength ? pendingText.substring(0, maxLength) : pendingText;

        if (!prev) {
          pendingCursorPositionRef.current = textToInsert.length;
          return textToInsert;
        }

        const currentSelection = cursorSelectionRef.current;
        const safePosition = Math.max(0, Math.min(currentSelection.start, prev.length));
        const before = prev.slice(0, safePosition);
        const after = prev.slice(safePosition);
        const availableSpace = maxLength - before.length - after.length;
        const clippedText = availableSpace > 0 ? textToInsert.slice(0, availableSpace) : '';
        const nextValue = `${before}${clippedText}${after}`;

        pendingCursorPositionRef.current = before.length + clippedText.length;
        return nextValue;
      });

      requestAnimationFrame(() => {
        const textarea = inputRef.current;
        if (!textarea) return;

        textarea.focus();
        const cursorPosition = pendingCursorPositionRef.current ?? textarea.value.length;
        textarea.setSelectionRange(cursorPosition, cursorPosition);
        updateCursorSelection(textarea);
        pendingCursorPositionRef.current = null;
      });
    }
  }, [pendingText, updateCursorSelection]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    updateCursorSelection(e.currentTarget);
  };

  // Handle paste event for images
  const handleInputPaste = useCallback(
    async (e: React.ClipboardEvent) => {
      if (!imageAttachmentsEnabled) return;

      // Check if clipboard contains image data
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault(); // Prevent default paste behavior for images
          await handlePaste(e.nativeEvent);
          return;
        }
      }
      // If no images, let default text paste happen
    },
    [imageAttachmentsEnabled, handlePaste]
  );

  // Handle screenshot capture
  const handleCaptureScreenshot = useCallback(
    async (mode: 'visible') => {
      if (!onCaptureScreenshot || isAtLimit) return;

      setIsCapturingScreenshot(true);
      try {
        const dataUrl = await onCaptureScreenshot(mode);
        if (dataUrl) {
          await addImage(dataUrl, 'screenshot');
        }
      } catch (error) {
        console.error('[ChatView] Screenshot capture failed:', error);
      } finally {
        setIsCapturingScreenshot(false);
      }
    },
    [onCaptureScreenshot, isAtLimit, addImage]
  );

  const handleAttachImages = useCallback(() => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/png,image/jpeg,image/webp';
    fileInput.multiple = true;
    fileInput.onchange = async (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (!files) return;

      for (const file of Array.from(files)) {
        const reader = new FileReader();
        reader.onload = async () => {
          if (reader.result) {
            await addImage(reader.result as string, 'drop');
          }
        };
        reader.readAsDataURL(file);
      }
    };
    fileInput.click();
  }, [addImage]);

  // Drag & drop state for form-level handling
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragCounterRef = useRef(0);

  // Handle drag events at form level
  const handleFormDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!imageAttachmentsEnabled || disabled || isStreaming) return;

      dragCounterRef.current++;
      if (e.dataTransfer?.types.includes('Files')) {
        setIsDraggingOver(true);
      }
    },
    [imageAttachmentsEnabled, disabled, isStreaming]
  );

  const handleFormDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDraggingOver(false);
    }
  }, []);

  const handleFormDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleFormDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounterRef.current = 0;
      setIsDraggingOver(false);

      if (!imageAttachmentsEnabled || disabled || isStreaming) return;

      // Use the handleDrop from useImageAttachments
      await handleDrop(e.nativeEvent);
    },
    [imageAttachmentsEnabled, disabled, isStreaming, handleDrop]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || isStreaming || isSending) return;

    // Allow sending with images even without text
    const hasContent = input.trim() || images.length > 0;
    if (!hasContent) return;

    // Get images for sending and clear them
    const imagesToSend = images.length > 0 ? getImagesForSend() : undefined;

    onSendMessage(input.trim(), contextEnabled, imagesToSend);
    setInput('');
    clearImages();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  let placeholderText = chrome.i18n.getMessage('placeholder_message') || 'Type a message...';
  if (contextEnabled) {
    placeholderText = chrome.i18n.getMessage('placeholder_context') || 'Ask about this page...';
  } else if (images.length > 0) {
    placeholderText = 'Add a message or send images...';
  }

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-lg font-black text-white shadow-lg shadow-primary-600/20">
            DM
          </div>
          <h2 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
            Welcome to DevMentorAI
          </h2>
          <p className="mx-auto max-w-sm text-sm text-gray-500 dark:text-gray-400">
            Create a session to start chatting with your AI assistant.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Messages area */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              Start a conversation by typing a message below.
            </p>
            {session.type === 'devops' && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-400 dark:text-gray-500">Quick prompts:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {['Explain Kubernetes pods', 'Best practices for CI/CD', 'Debug AWS Lambda'].map(
                    (prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setInput(prompt)}
                        className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        {prompt}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
            {session.type === 'writing' && (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-gray-400 dark:text-gray-500">Quick prompts:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    'Write a professional email',
                    'Translate to Spanish',
                    'Make this more formal',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setInput(prompt)}
                      className="px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          messages.map((message) => <MessageBubble key={message.id} message={message} />)
        )}

        {/* Sending indicator - shown when uploading images / initiating request */}
        {isSending && !isStreaming && (
          <div className="flex items-center gap-3 p-3 bg-linear-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-lg border border-amber-100 dark:border-amber-800/50">
            <div className="flex items-center gap-2">
              <Upload className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-pulse" />
              <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
            </div>
            <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Sending your message...
            </span>
          </div>
        )}

        {/* C.4 - Enhanced thinking indicator */}
        {isStreaming && (
          <div className="flex items-center gap-3 p-3 bg-linear-to-r from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 rounded-lg border border-primary-100 dark:border-primary-800/50">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary-600 dark:text-primary-400 animate-pulse" />
              <div className="flex gap-1">
                <span
                  className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-2 h-2 bg-primary-500 rounded-full animate-bounce"
                  style={{ animationDelay: '300ms' }}
                />
              </div>
            </div>
            <span className="text-sm font-medium text-primary-700 dark:text-primary-300">
              {chrome.i18n.getMessage('status_thinking') || 'Thinking...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onDragEnter={handleFormDragEnter}
        onDragLeave={handleFormDragLeave}
        onDragOver={handleFormDragOver}
        onDrop={handleFormDrop}
        className={cn(
          'border-t border-gray-200 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-900 relative',
          isDraggingOver && 'ring-2 ring-primary-400 ring-inset'
        )}
      >
        {/* Drag overlay */}
        {isDraggingOver && (
          <div className="absolute inset-0 bg-primary-50/80 dark:bg-primary-900/50 flex items-center justify-center z-10 rounded-lg pointer-events-none">
            <div className="text-center">
              <ImagePlus className="w-10 h-10 mx-auto mb-2 text-primary-500" />
              <p className="text-sm font-medium text-primary-700 dark:text-primary-300">
                Drop images here
              </p>
            </div>
          </div>
        )}

        {/* Image attachment zone */}
        {imageAttachmentsEnabled && (
          <ImageAttachmentZone
            images={images}
            isAtLimit={isAtLimit}
            remainingSlots={remainingSlots}
            onRemoveImage={removeImage}
            onDrop={handleDrop}
            error={lastError}
            onClearError={clearError}
            enabled={imageAttachmentsEnabled && !disabled && !isStreaming}
          />
        )}

        {/* Context preview bar (shows when context is enabled) */}
        {contextEnabled && extractedContext && (
          <div className="mb-2 px-2 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-200 dark:border-indigo-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs">
                <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span className="font-medium text-indigo-700 dark:text-indigo-300">
                  {platform?.specificProduct || platform?.type || 'Page Context'}
                </span>
                {platform && platform.confidence >= 0.7 && (
                  <span className="px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-800/50 text-indigo-600 dark:text-indigo-400 rounded-sm text-[10px]">
                    {Math.round(platform.confidence * 100)}% match
                  </span>
                )}
                {errorCount > 0 && (
                  <span className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400 rounded-sm text-[10px]">
                    <AlertTriangle className="w-3 h-3" />
                    {errorCount} errors detected
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowContextPreview(!showContextPreview)}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {showContextPreview ? 'Hide' : 'Preview'}
              </button>
            </div>

            {showContextPreview && (
              <div className="mt-2 pt-2 border-t border-indigo-200 dark:border-indigo-700 space-y-1 text-xs text-gray-600 dark:text-gray-400">
                <div className="truncate">
                  <span className="font-medium">URL:</span> {extractedContext.page.url}
                </div>
                {extractedContext.text.selectedText && (
                  <div className="truncate">
                    <span className="font-medium">Selection:</span>{' '}
                    {extractedContext.text.selectedText.substring(0, 100)}...
                  </div>
                )}
                {extractedContext.text.headings.length > 0 && (
                  <div className="truncate">
                    <span className="font-medium">Headings:</span>{' '}
                    {extractedContext.text.headings
                      .slice(0, 3)
                      .map((h) => h.text)
                      .join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div
          className={cn(
            'rounded-2xl border bg-white dark:bg-gray-800 transition-shadow',
            'border-gray-200 dark:border-gray-700',
            'focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20',
            contextEnabled && 'border-indigo-300 dark:border-indigo-700',
            images.length > 0 && 'border-primary-300 dark:border-primary-700'
          )}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onKeyUp={(e) => updateCursorSelection(e.currentTarget)}
            onSelect={(e) => updateCursorSelection(e.currentTarget)}
            onClick={(e) => updateCursorSelection(e.currentTarget)}
            onBlur={(e) => updateCursorSelection(e.currentTarget)}
            onPaste={handleInputPaste}
            placeholder={placeholderText}
            disabled={disabled || isStreaming || isSending}
            rows={1}
            className={cn(
              'w-full px-3 pt-3 pb-1 text-sm resize-none border-0 bg-transparent',
              'text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500',
              'focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed',
              'max-h-32'
            )}
            style={{
              minHeight: '44px',
              maxHeight: '128px',
              lineHeight: '22px',
              boxSizing: 'border-box',
            }}
          />

          <div className="flex items-center gap-1 px-1.5 pb-1.5">
            {onToggleContext && (
              <button
                type="button"
                onClick={onToggleContext}
                disabled={isStreaming || isExtractingContext}
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0',
                  contextEnabled
                    ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200',
                  (isStreaming || isExtractingContext) && 'opacity-50 cursor-not-allowed'
                )}
                title={
                  contextEnabled
                    ? chrome.i18n.getMessage('context_mode_on') ||
                      'Context mode ON - Click to disable'
                    : chrome.i18n.getMessage('context_mode_off') || 'Use page context'
                }
              >
                {isExtractingContext ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className={cn('w-4 h-4', contextEnabled && 'animate-pulse')} />
                )}
              </button>
            )}

            {imageAttachmentsEnabled && onCaptureScreenshot && (
              <button
                type="button"
                onClick={() => handleCaptureScreenshot('visible')}
                disabled={disabled || isStreaming || isCapturingScreenshot || isAtLimit}
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0',
                  'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200',
                  (disabled || isStreaming || isCapturingScreenshot || isAtLimit) &&
                    'opacity-50 cursor-not-allowed'
                )}
                title={isAtLimit ? 'Image limit reached' : 'Capture visible tab screenshot'}
              >
                <Camera className={cn('w-4 h-4', isCapturingScreenshot && 'animate-pulse')} />
              </button>
            )}

            {imageAttachmentsEnabled && !isAtLimit && (
              <button
                type="button"
                onClick={handleAttachImages}
                disabled={disabled || isStreaming}
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0',
                  'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200',
                  (disabled || isStreaming) && 'opacity-50 cursor-not-allowed'
                )}
                title="Attach images"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
            )}

            <div className="flex-1" />

            {isStreaming || isSending ? (
              <button
                type="button"
                onClick={onAbort}
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-lg text-white transition-colors shrink-0',
                  isStreaming ? 'bg-red-500 hover:bg-red-600' : 'bg-amber-500 hover:bg-amber-600'
                )}
                title={isStreaming ? 'Stop' : 'Cancel'}
              >
                {isSending && !isStreaming ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
              </button>
            ) : (
              <button
                type="submit"
                disabled={(!input.trim() && images.length === 0) || disabled}
                className={cn(
                  'flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0',
                  (input.trim() || images.length > 0) && !disabled
                    ? 'bg-primary-600 hover:bg-primary-700 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                )}
                title={chrome.i18n.getMessage('btn_send') || 'Send'}
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Context mode indicator text */}
        {contextEnabled && !extractedContext && (
          <div className="mt-1.5 text-[10px] text-center text-indigo-600 dark:text-indigo-400">
            {chrome.i18n.getMessage('context_mode_hint') ||
              'Context mode: AI will analyze the current page'}
          </div>
        )}
      </form>
    </div>
  );
}
