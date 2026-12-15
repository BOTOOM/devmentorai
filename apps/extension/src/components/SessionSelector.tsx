import type { Session } from '@devmentorai/shared';
import { SESSION_TYPE_CONFIGS } from '@devmentorai/shared';
import {
  Bot,
  ChevronDown,
  Code,
  Cpu,
  MessageSquare,
  PenLine,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/utils';
import { isWritingAssistantSession } from '../services/writing-assistant-session';

interface SessionSelectorProps {
  sessions: Session[];
  activeSessionId?: string;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onChangeModel?: () => void;
  canChangeModel?: boolean;
}

const TYPE_VISUALS: Record<Session['type'], { icon: typeof Bot; color: string }> = {
  devops: { icon: Wrench, color: 'bg-devops' },
  writing: { icon: PenLine, color: 'bg-writing' },
  development: { icon: Code, color: 'bg-development' },
  general: { icon: Bot, color: 'bg-primary-500' },
};

function SessionTypeIcon({ type, className }: { type: Session['type']; className?: string }) {
  const visual = TYPE_VISUALS[type] ?? TYPE_VISUALS.general;
  const Icon = visual.icon;

  return (
    <span
      className={cn(
        'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-white',
        visual.color,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </span>
  );
}

export function SessionSelector({
  sessions,
  activeSessionId,
  onSelectSession,
  onDeleteSession,
  onChangeModel,
  canChangeModel = false,
}: Readonly<SessionSelectorProps>) {
  const [isOpen, setIsOpen] = useState(false);

  const activeSession = sessions.find((s) => s.id === activeSessionId);
  const activeConfig = activeSession ? SESSION_TYPE_CONFIGS[activeSession.type] : null;
  const isActiveWritingAssistant = activeSession ? isWritingAssistantSession(activeSession) : false;

  if (sessions.length === 0) {
    return (
      <div className="border-b border-gray-200 px-3 py-2 dark:border-gray-700">
        <p className="text-center text-xs text-gray-500 dark:text-gray-400">
          No sessions yet. Create one to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="relative border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-1.5 px-2 py-1.5">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-xl px-1.5 text-left transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-expanded={isOpen}
          aria-label="Select session"
        >
          <SessionTypeIcon type={activeSession?.type || 'general'} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 truncate text-sm font-medium text-gray-900 dark:text-white">
              <span className="truncate">{activeSession?.name || 'Select a session'}</span>
              {isActiveWritingAssistant && <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />}
            </span>
            <span className="block truncate text-[10px] text-gray-500 dark:text-gray-400">
              {isActiveWritingAssistant
                ? 'Quick Actions History'
                : activeConfig?.name || 'No session selected'}
            </span>
          </span>
          <ChevronDown
            className={cn(
              'h-4 w-4 shrink-0 text-gray-400 transition-transform',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        {activeSession && (
          <button
            type="button"
            onClick={onChangeModel}
            disabled={!canChangeModel}
            className={cn(
              'flex h-8 max-w-28 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 text-[11px] text-gray-600 transition-colors dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300',
              canChangeModel
                ? 'hover:border-primary-300 hover:text-primary-600 dark:hover:border-primary-700 dark:hover:text-primary-400'
                : 'cursor-default opacity-70'
            )}
            title={canChangeModel ? 'Switch model' : `Model: ${activeSession.model}`}
          >
            <Cpu className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-medium">{activeSession.model}</span>
            {activeSession.reasoningEffort && (
              <span className="rounded-sm bg-purple-100 px-1 text-[9px] text-purple-700 dark:bg-purple-900/30 dark:text-purple-300">
                {activeSession.reasoningEffort}
              </span>
            )}
          </button>
        )}
      </div>

      {isOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setIsOpen(false)}
            aria-label="Close session selector"
          />
          <div className="absolute left-2 right-2 z-20 mt-0.5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
            <div className="max-h-64 overflow-y-auto p-1">
              {sessions.map((session) => {
                const config = SESSION_TYPE_CONFIGS[session.type];
                const isActive = session.id === activeSessionId;
                const isWritingAssistant = isWritingAssistantSession(session);

                return (
                  <div
                    key={session.id}
                    className={cn(
                      'group flex items-center rounded-lg transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50',
                      isActive && 'bg-primary-50 dark:bg-primary-900/20'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSession(session.id);
                        setIsOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-left"
                    >
                      <SessionTypeIcon type={session.type} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'flex items-center gap-1.5 truncate text-sm font-medium',
                            isActive
                              ? 'text-primary-600 dark:text-primary-400'
                              : 'text-gray-900 dark:text-white'
                          )}
                        >
                          <span className="truncate">{session.name}</span>
                          {isWritingAssistant && (
                            <Sparkles className="h-3 w-3 shrink-0 text-amber-500" />
                          )}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400">
                          <MessageSquare className="h-3 w-3" />
                          {session.messageCount} messages
                          {isWritingAssistant && (
                            <span className="ml-1 text-amber-600 dark:text-amber-400">
                              • Quick Actions
                            </span>
                          )}
                        </span>
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSession(session.id);
                      }}
                      className="mr-1 flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
                      title={`Delete ${config?.name || 'session'}`}
                      aria-label={`Delete ${session.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
