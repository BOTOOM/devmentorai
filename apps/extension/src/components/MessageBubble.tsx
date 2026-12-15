import type { ImageAttachment, Message } from '@devmentorai/shared';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  Image as ImageIcon,
  Replace,
  User,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { ImageLightbox } from './ImageLightbox';
import { ImageThumbnail } from './ImageThumbnail';
import { MarkdownContent } from './MarkdownContent';

interface MessageBubbleProps {
  message: Message;
  onReplaceText?: (text: string) => void; // D.3, D.4 - Callback to replace selected text
}

export function MessageBubble({ message, onReplaceText }: Readonly<MessageBubbleProps>) {
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const images = message.metadata?.images || [];
  const hasImages = images.length > 0;

  // Don't render empty assistant messages (A.2 fix) - but allow if has images
  if (message.role === 'assistant' && !message.content.trim() && !hasImages) {
    return null;
  }

  // D.3, D.4 - Check if this is a translate/rewrite action
  const action = message.metadata?.action;
  const isReplaceableAction =
    !isUser && (action === 'translate' || action === 'rewrite' || action === 'fix_grammar');
  let bubbleClassName = 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-md';

  if (isUser) {
    bubbleClassName = 'bg-primary-600 text-white rounded-tr-md';
  } else if (isSystem) {
    bubbleClassName =
      'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800';
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleReplace = () => {
    if (onReplaceText) {
      onReplaceText(message.content);
    }
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  // Get image source for display (prefer thumbnailUrl, fallback to dataUrl)
  const getImageSrc = (img: ImageAttachment): string => {
    return img.thumbnailUrl || img.dataUrl || '';
  };

  return (
    <>
      <div className={cn('group flex gap-2', isUser ? 'flex-row-reverse' : 'flex-row')}>
        {/* Avatar */}
        <div
          className={cn(
            'shrink-0 w-6 h-6 rounded-lg flex items-center justify-center',
            isUser
              ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
          )}
        >
          {isUser ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
        </div>

        {/* Message content */}
        <div
          className={cn('flex flex-col min-w-0 max-w-[85%]', isUser ? 'items-end' : 'items-start')}
        >
          {/* Context indicator */}
          {message.metadata?.action && (
            <div className="flex items-center gap-1 mb-1 text-xs text-gray-500 dark:text-gray-400">
              <Wrench className="w-3 h-3" />
              <span>{formatAction(message.metadata.action)}</span>
            </div>
          )}

          {/* Bubble */}
          <div
            className={cn('px-3 py-2 rounded-2xl min-w-0 max-w-full shadow-xs', bubbleClassName)}
          >
            {/* Image attachments */}
            {hasImages && (
              <div
                className={cn(
                  'flex flex-wrap gap-2 mb-2',
                  images.length === 1 ? 'justify-center' : ''
                )}
              >
                {images.map((img, index) => (
                  <ImageThumbnail
                    key={img.id}
                    src={getImageSrc(img)}
                    alt={`Attachment ${index + 1}`}
                    source={img.source}
                    size={images.length === 1 ? 'lg' : 'md'}
                    onClick={() => openLightbox(index)}
                    isLoading={!getImageSrc(img)}
                  />
                ))}
              </div>
            )}

            {/* Text content */}
            {message.content && (
              <MarkdownContent
                content={message.content}
                variant={isUser ? 'user' : isSystem ? 'system' : 'assistant'}
              />
            )}

            {/* Error display */}
            {message.metadata?.error && (
              <div className="mt-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg flex items-start gap-2 border border-red-100 dark:border-red-800/50">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div className="flex-1 whitespace-pre-wrap">{message.metadata.error}</div>
              </div>
            )}

            {/* Images-only indicator when no text */}
            {!message.content && hasImages && (
              <div
                className={cn(
                  'flex items-center gap-1 text-xs',
                  isUser ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
                )}
              >
                <ImageIcon className="w-3 h-3" />
                <span>
                  {images.length} image{images.length > 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>

          {/* D.3, D.4 - Action buttons for copy/replace */}
          {!isUser && message.content && (
            <div className="mt-1 flex h-6 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <button
                type="button"
                onClick={handleCopy}
                className="flex h-6 w-6 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
                title={copied ? 'Copied' : 'Copy to clipboard'}
                aria-label={copied ? 'Copied' : 'Copy to clipboard'}
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-green-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>

              {isReplaceableAction && onReplaceText && (
                <button
                  type="button"
                  onClick={handleReplace}
                  className="flex h-6 w-6 items-center justify-center rounded-lg text-primary-600 transition-colors hover:bg-primary-50 hover:text-primary-700 dark:text-primary-400 dark:hover:bg-primary-900/20 dark:hover:text-primary-300"
                  title="Replace original text"
                  aria-label="Replace original text"
                >
                  <Replace className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Timestamp */}
          <span className="mt-0.5 text-[10px] text-gray-400 dark:text-gray-500">
            {formatTime(message.timestamp)}
          </span>

          {/* Tool calls indicator */}
          {message.metadata?.toolCalls && message.metadata.toolCalls.length > 0 && (
            <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Wrench className="w-3 h-3" />
                {message.metadata.toolCalls.length} tool(s) executed
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox for viewing images */}
      {lightboxIndex !== null && hasImages && (
        <ImageLightbox
          images={images.map((img) => ({
            thumbnailSrc: getImageSrc(img),
            fullSrc: img.fullImageUrl, // Will load full image, fallback to thumbnail
            alt: `Image from ${img.source}`,
            source: img.source,
          }))}
          initialIndex={lightboxIndex}
          onClose={closeLightbox}
        />
      )}
    </>
  );
}

function formatAction(action: string): string {
  const actions: Record<string, string> = {
    explain: 'Explaining',
    translate: 'Translating',
    rewrite: 'Rewriting',
    fix_grammar: 'Fixing grammar',
    summarize: 'Summarizing',
    expand: 'Expanding',
    analyze_config: 'Analyzing config',
    diagnose_error: 'Diagnosing error',
  };
  return actions[action] || action;
}

function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}
