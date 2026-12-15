/**
 * ImageThumbnail Component
 *
 * Displays a single image thumbnail with optional remove button.
 * Used in both the attachment zone and message history.
 */

import type { ImageSource } from '@devmentorai/shared';
import { Camera, ClipboardPaste, FileInput, Image as ImageIcon, Loader2, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface ImageThumbnailProps {
  /** Image source URL (data URL or backend URL) */
  src: string;
  /** Alt text for accessibility */
  alt?: string;
  /** Image source type for badge display */
  source?: ImageSource;
  /** Whether to show the remove button */
  showRemove?: boolean;
  /** Callback when remove button is clicked */
  onRemove?: () => void;
  /** Callback when thumbnail is clicked (for lightbox) */
  onClick?: () => void;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Whether the image is loading */
  isLoading?: boolean;
  /** Whether this is in a draft state (before sending) */
  isDraft?: boolean;
  /** Additional CSS classes */
  className?: string;
}

const sizeClasses = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-20 h-20',
};

const sourceIcons: Record<ImageSource, typeof Camera> = {
  screenshot: Camera,
  paste: ClipboardPaste,
  drop: FileInput,
};

export function ImageThumbnail({
  src,
  alt = 'Attached image',
  source,
  showRemove = false,
  onRemove,
  onClick,
  size = 'md',
  isLoading = false,
  isDraft = false,
  className,
}: ImageThumbnailProps) {
  const SourceIcon = source ? sourceIcons[source] : null;

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onRemove?.();
  };

  const handleImageClick = (e: React.MouseEvent) => {
    // Only trigger onClick if not clicking the remove button
    if (onClick && !(e.target as HTMLElement).closest('button')) {
      onClick();
    }
  };

  const handleImageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={cn(
        'relative group rounded-lg border-2 transition-all',
        isDraft
          ? 'border-primary-300 dark:border-primary-600 border-dashed'
          : 'border-gray-200 dark:border-gray-700',
        onClick && 'cursor-pointer hover:border-primary-400 dark:hover:border-primary-500',
        sizeClasses[size],
        className
      )}
    >
      {/* Image container with overflow hidden */}
      <div
        className="w-full h-full overflow-hidden rounded-md"
        onClick={handleImageClick}
        onKeyDown={handleImageKeyDown}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
      >
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          </div>
        ) : src ? (
          <img src={src} alt={alt} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <ImageIcon className="w-5 h-5 text-gray-400" />
          </div>
        )}

        {/* Hover overlay for clickable thumbnails */}
        {onClick && !isLoading && (
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center pointer-events-none">
            <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              View
            </span>
          </div>
        )}
      </div>

      {/* Source badge */}
      {source && !isLoading && (
        <div
          className="pointer-events-none absolute bottom-0.5 left-0.5 flex h-4 w-4 items-center justify-center rounded-md bg-black/60 text-white"
          title={`Source: ${source}`}
        >
          {SourceIcon ? <SourceIcon className="h-2.5 w-2.5" /> : null}
        </div>
      )}

      {/* Remove button - positioned inside the container */}
      {showRemove && onRemove && (
        <button
          type="button"
          onClick={handleRemoveClick}
          className={cn(
            'absolute top-0.5 right-0.5 w-5 h-5 rounded-full',
            'bg-red-500 hover:bg-red-600 text-white',
            'flex items-center justify-center',
            'shadow-md z-10',
            'transition-opacity duration-150',
            // Always visible on touch devices, hover on desktop
            'opacity-80 sm:opacity-0 sm:group-hover:opacity-100'
          )}
          title="Remove image"
          aria-label="Remove image"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
