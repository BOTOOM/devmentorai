import type { UpdateInfo } from '@devmentorai/shared';
/**
 * Update notification banner.
 * Shows when a newer version of extension or backend is available.
 */
import { X } from 'lucide-react';
import { useState } from 'react';

interface UpdateBannerProps {
  extensionUpdate: UpdateInfo | null;
  backendUpdate: UpdateInfo | null;
  onDismiss: () => void;
}

export function UpdateBanner({
  extensionUpdate,
  backendUpdate,
  onDismiss,
}: Readonly<UpdateBannerProps>) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const hasExtUpdate = extensionUpdate?.hasUpdate;
  const hasBackendUpdate = backendUpdate?.hasUpdate;

  if (!hasExtUpdate && !hasBackendUpdate) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss();
  };

  return (
    <div className="px-3 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 flex items-center justify-between gap-2">
      <div className="flex-1 min-w-0">
        {hasExtUpdate && (
          <p className="text-xs text-amber-800 dark:text-amber-300">
            Extension v{extensionUpdate.latestVersion} is rolling out through your browser store.
            You should receive it automatically soon.
            <a
              href={extensionUpdate.releaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 underline hover:text-amber-600 dark:hover:text-amber-200"
            >
              What changed?
            </a>
          </p>
        )}
        {hasBackendUpdate && (
          <p className="text-xs text-amber-800 dark:text-amber-300">
            Backend v{backendUpdate.latestVersion} available
            <span className="ml-1 text-amber-600 dark:text-amber-400">
              npx devmentorai-server@latest
            </span>
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-amber-500 transition-colors hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-900/30 dark:hover:text-amber-300"
        title="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
