import type { CopilotAuthStatus, CopilotQuotaStatus } from '@devmentorai/shared';
import { HelpCircle, Loader2, Plus, Settings, User, Wifi, WifiOff } from 'lucide-react';
import { cn } from '../lib/utils';

interface HeaderProps {
  connectionStatus: 'connecting' | 'connected' | 'disconnected';
  authStatus?: CopilotAuthStatus | null;
  quotaStatus?: CopilotQuotaStatus | null;
  onNewSession: () => void;
  onOpenSettings?: () => void;
  onOpenHelp?: () => void; // D.2
  onViewPage?: () => void; // D.1
}

function formatQuota(status?: CopilotQuotaStatus | null): string | null {
  if (!status) return null;

  let pctRemaining: number | null = null;
  if (typeof status.percentageRemaining === 'number') {
    pctRemaining = status.percentageRemaining;
  } else if (typeof status.percentageUsed === 'number') {
    pctRemaining = 100 - status.percentageUsed;
  }

  const used = typeof status.used === 'number' ? status.used : null;
  const included = typeof status.included === 'number' ? status.included : null;

  const compactPct =
    typeof pctRemaining === 'number' ? `${Math.max(0, Math.round(pctRemaining))}% left` : null;
  const compactUsage = used !== null && included !== null ? `${used}/${included}` : null;

  if (compactPct && compactUsage) return `${compactPct} · ${compactUsage}`;
  return compactPct || compactUsage;
}

export function Header({
  connectionStatus,
  authStatus,
  quotaStatus,
  onNewSession,
  onOpenSettings,
  onOpenHelp,
  onViewPage: _onViewPage,
}: Readonly<HeaderProps>) {
  const statusConfig = {
    connecting: {
      icon: Loader2,
      text: chrome.i18n.getMessage('status_connecting') || 'Connecting...',
      className: 'text-yellow-500 animate-spin',
      dotClassName: 'bg-yellow-500 animate-pulse',
    },
    connected: {
      icon: Wifi,
      text: chrome.i18n.getMessage('status_connected') || 'Connected',
      className: 'text-green-500',
      dotClassName: 'bg-green-500',
    },
    disconnected: {
      icon: WifiOff,
      text: chrome.i18n.getMessage('status_disconnected') || 'Disconnected',
      className: 'text-red-500',
      dotClassName: 'bg-red-500',
    },
  };

  const status = statusConfig[connectionStatus];
  const quotaLabel = formatQuota(quotaStatus);
  const accountName = authStatus?.login || 'copilot-user';
  const loginLabel = authStatus?.isAuthenticated ? `@${accountName}` : 'Copilot login required';

  return (
    <header className="flex h-12 items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-600 text-xs font-black text-white">
          DM
        </div>
        <span className="truncate text-sm font-semibold text-gray-900 dark:text-white">
          DevMentorAI
        </span>
        <span
          className={cn('h-2 w-2 shrink-0 rounded-full', status.dotClassName)}
          title={status.text}
          role="img"
          aria-label={status.text}
        />

        {connectionStatus === 'connected' && authStatus && (
          <span
            className={cn(
              'inline-flex h-6 max-w-24 items-center gap-1 truncate rounded-full border px-1.5 text-[10px] font-medium',
              authStatus.isAuthenticated
                ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-700/50 dark:bg-green-900/20 dark:text-green-300'
                : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-700/50 dark:bg-amber-900/20 dark:text-amber-300'
            )}
            title={`${loginLabel}${quotaLabel ? ` · Quota ${quotaLabel}` : ''}`}
          >
            <User className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {authStatus.isAuthenticated ? (quotaLabel?.split(' ')[0] ?? 'OK') : 'Login'}
            </span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onNewSession}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-white transition-colors hover:bg-primary-700"
          aria-label={chrome.i18n.getMessage('btn_new_session') || 'New session'}
          title={chrome.i18n.getMessage('btn_new_session') || 'New session'}
        >
          <Plus className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          aria-label="Settings"
          title="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
          aria-label="Help & shortcuts"
          title="Help & shortcuts"
        >
          <HelpCircle className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
