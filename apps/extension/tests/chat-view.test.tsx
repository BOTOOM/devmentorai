import type { Session } from '@devmentorai/shared';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatView } from '../src/components/ChatView';

const session: Session = {
  id: 'session-1',
  name: 'Test session',
  type: 'general',
  status: 'active',
  model: 'gpt-5-mini',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  messageCount: 0,
};

describe('ChatView composer', () => {
  beforeEach(() => {
    vi.stubGlobal('chrome', {
      i18n: {
        getMessage: vi.fn(() => ''),
      },
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows screenshot capture independently of page context mode', async () => {
    const onCaptureScreenshot = vi.fn().mockResolvedValue('data:image/png;base64,aGVsbG8=');
    const onToggleContext = vi.fn();

    render(
      <ChatView
        session={session}
        messages={[]}
        isStreaming={false}
        onSendMessage={vi.fn()}
        onAbort={vi.fn()}
        contextEnabled={false}
        onToggleContext={onToggleContext}
        imageAttachmentsEnabled={true}
        onCaptureScreenshot={onCaptureScreenshot}
      />
    );

    const screenshotButton = screen.getByTitle('Capture visible tab screenshot');
    expect(screenshotButton).toBeTruthy();

    fireEvent.click(screenshotButton);

    await waitFor(() => expect(onCaptureScreenshot).toHaveBeenCalledWith('visible'));
    expect(onToggleContext).not.toHaveBeenCalled();
  });

  it('keeps context and image attachment actions compact and separate', () => {
    render(
      <ChatView
        session={session}
        messages={[]}
        isStreaming={false}
        onSendMessage={vi.fn()}
        onAbort={vi.fn()}
        contextEnabled={false}
        onToggleContext={vi.fn()}
        imageAttachmentsEnabled={true}
        onCaptureScreenshot={vi.fn()}
      />
    );

    expect(screen.getByTitle('Use page context')).toBeTruthy();
    expect(screen.getByTitle('Capture visible tab screenshot')).toBeTruthy();
    expect(screen.getByTitle('Attach images')).toBeTruthy();
  });
});
