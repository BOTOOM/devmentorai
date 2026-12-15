/**
 * Floating Response Popup Component
 * Shows AI response with streaming support and Replace/Copy actions
 */

import type { SelectionContext, TextReplacementBehavior } from '@devmentorai/shared';
import { copyTextToClipboard, replaceSelectedText } from '../../lib/text-replacer';

let popupContainer: HTMLDivElement | null = null;
let currentContent = '';
let isComplete = false;
let currentContext: SelectionContext | null = null;
let onDismissCallback: (() => void) | null = null;
let anchorPosition: PopupPosition | null = null;
let hasBeenDragged = false;

interface PopupPosition {
  x: number;
  y: number;
}

interface PopupContainerWithHandlers extends HTMLDivElement {
  __keydownHandler?: (event: KeyboardEvent) => void;
}

interface PopupContentWithHandlers extends HTMLElement {
  __clickHandler?: (event: Event) => void;
  __mouseDownHandler?: (event: Event) => void;
}

/**
 * Create and show the floating response popup
 */
export function createFloatingResponsePopup(
  position: PopupPosition,
  context: SelectionContext,
  behavior: TextReplacementBehavior,
  onDismiss?: () => void
): void {
  removeFloatingResponsePopup();

  anchorPosition = position;
  currentContext = context;
  currentContent = '';
  isComplete = false;
  onDismissCallback = onDismiss || null;
  hasBeenDragged = false;

  // Create shadow host for style isolation
  popupContainer = document.createElement('div');
  popupContainer.id = 'devmentorai-response-popup';
  popupContainer.style.cssText = `
    position: fixed;
    z-index: 2147483646;
    font-family: system-ui, -apple-system, sans-serif;
  `;

  const shadow = popupContainer.attachShadow({ mode: 'open' });

  // Inject styles
  const styles = document.createElement('style');
  styles.textContent = getStyles();
  shadow.appendChild(styles);

  // Create popup element
  const popup = document.createElement('div');
  popup.className = 'popup';
  popup.id = 'popup-content';
  renderLoadingState(popup);
  shadow.appendChild(popup);

  document.body.appendChild(popupContainer);

  // Position popup
  positionPopup(position);
  requestAnimationFrame(() => positionPopup());

  // Setup keyboard handlers
  setupKeyboardHandlers(shadow);

  // Attach button handlers for initial loading state (dismiss button)
  attachButtonHandlers(shadow);

  // Setup drag handlers
  setupDragHandlers(shadow);

  // Auto-replace if behavior is 'auto'
  if (behavior === 'auto') {
    // Will be handled when content is complete
  }
}

/**
 * Update the popup with streaming content
 */
export function updateFloatingResponseContent(content: string, isStreaming: boolean): void {
  console.log('[FloatingPopup] updateContent:', {
    hasContainer: !!popupContainer,
    contentLength: content.length,
    isStreaming,
  });

  if (!popupContainer) {
    console.warn('[FloatingPopup] No container, cannot update content');
    return;
  }

  currentContent = content;
  isComplete = !isStreaming;

  const shadow = popupContainer.shadowRoot;
  if (!shadow) {
    console.warn('[FloatingPopup] No shadowRoot');
    return;
  }

  const popup = shadow.getElementById('popup-content');
  if (!popup) {
    console.warn('[FloatingPopup] No popup element');
    return;
  }

  renderContentState(popup, content, isStreaming ? 'streaming' : 'complete');

  // Attach handlers to the freshly rendered header and buttons
  attachButtonHandlers(shadow);
  setupDragHandlers(shadow);

  // Reposition with updated dimensions after render
  requestAnimationFrame(() => positionPopup());
}

/**
 * Show error state in the popup
 */
export function showFloatingResponseError(error: string): void {
  if (!popupContainer) return;

  isComplete = true;

  const shadow = popupContainer.shadowRoot;
  if (!shadow) return;

  const popup = shadow.getElementById('popup-content');
  if (!popup) return;

  renderErrorState(popup, error);

  // Attach handlers to the freshly rendered header and buttons
  attachButtonHandlers(shadow);
  setupDragHandlers(shadow);

  // Reposition with updated dimensions after render
  requestAnimationFrame(() => positionPopup());
}

/**
 * Show success notice briefly then dismiss
 */
export function showSuccessNotice(message: string): void {
  if (!popupContainer) return;

  const shadow = popupContainer.shadowRoot;
  if (!shadow) return;

  const popup = shadow.getElementById('popup-content');
  if (!popup) return;

  renderSuccessState(popup, message);

  // Auto-dismiss after delay
  setTimeout(() => {
    removeFloatingResponsePopup();
  }, 1500);
}

/**
 * Remove the popup
 */
export function removeFloatingResponsePopup(): void {
  if (popupContainer) {
    const keydownHandler = (popupContainer as { __keydownHandler?: (e: KeyboardEvent) => void })
      .__keydownHandler;
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
    }
    popupContainer.remove();
    popupContainer = null;
  }
  currentContent = '';
  isComplete = false;
  currentContext = null;
  anchorPosition = null;
  if (onDismissCallback) {
    onDismissCallback();
    onDismissCallback = null;
  }
}

/**
 * Check if popup is currently visible
 */
export function isFloatingResponsePopupVisible(): boolean {
  return popupContainer !== null;
}

/**
 * Get current popup content
 */
export function getCurrentContent(): string {
  return currentContent;
}

// ============================================================================
// Private Helpers
// ============================================================================

function positionPopup(position?: PopupPosition): void {
  if (!popupContainer || hasBeenDragged) return;

  const referencePosition = position || anchorPosition;
  if (!referencePosition) return;

  const popupElement = popupContainer.shadowRoot?.getElementById('popup-content');
  const popupRect = popupElement?.getBoundingClientRect();

  const popupWidth = popupRect?.width || 360;
  const popupHeight = popupRect?.height || 260;
  const padding = 10;
  const toolbarOffset = 60; // Avoid collision with selection toolbar

  let left = referencePosition.x - popupWidth / 2;
  let top = referencePosition.y + toolbarOffset; // Prefer below toolbar

  // Ensure popup stays within viewport
  const maxX = Math.max(padding, window.innerWidth - popupWidth - padding);
  const maxY = Math.max(padding, window.innerHeight - popupHeight - padding);

  left = Math.max(padding, Math.min(left, maxX));

  // If it does not fit below, try placing above the anchor
  if (top > maxY) {
    const topAboveSelection = referencePosition.y - popupHeight - 12;
    top = topAboveSelection >= padding ? topAboveSelection : maxY;
  }

  top = Math.max(padding, Math.min(top, maxY));

  popupContainer.style.left = `${left}px`;
  popupContainer.style.top = `${top}px`;
}

function setupKeyboardHandlers(_shadow: ShadowRoot): void {
  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      removeFloatingResponsePopup();
    } else if (e.key === 'Enter' && isComplete && currentContent) {
      e.preventDefault();
      e.stopPropagation();
      handleReplace();
    }
  };

  document.addEventListener('keydown', handleKeydown);

  // Cleanup on popup removal (stored in container for access)
  if (popupContainer) {
    (popupContainer as PopupContainerWithHandlers).__keydownHandler = handleKeydown;
  }
}

function setupDragHandlers(shadow: ShadowRoot): void {
  const header = shadow.querySelector('.header') as HTMLElement;
  if (!header || !popupContainer) return;
  const container = popupContainer;

  let isDragging = false;
  let startX = 0;
  let startY = 0;
  let initialLeft = 0;
  let initialTop = 0;

  header.addEventListener('pointerdown', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, select, [data-no-drag="true"]')) {
      return;
    }

    isDragging = true;
    hasBeenDragged = true;
    startX = e.clientX;
    startY = e.clientY;

    const rect = container.getBoundingClientRect();
    initialLeft = rect.left;
    initialTop = rect.top;

    header.setPointerCapture(e.pointerId);
  });

  header.addEventListener('pointermove', (e) => {
    if (!isDragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    const newLeft = initialLeft + dx;
    const newTop = initialTop + dy;

    container.style.left = `${newLeft}px`;
    container.style.top = `${newTop}px`;
  });

  header.addEventListener('pointerup', (e) => {
    isDragging = false;
    header.releasePointerCapture(e.pointerId);
  });

  header.addEventListener('pointercancel', (e) => {
    isDragging = false;
    header.releasePointerCapture(e.pointerId);
  });
}

function attachButtonHandlers(shadow: ShadowRoot): void {
  console.log('[FloatingPopup] attachButtonHandlers called');

  // Use event delegation on the popup content instead of individual button handlers
  const popup = shadow.getElementById('popup-content') as PopupContentWithHandlers | null;
  if (!popup) {
    console.warn('[FloatingPopup] No popup element for event delegation');
    return;
  }

  // Remove existing handler if any
  const existingHandler = popup.__clickHandler;
  if (existingHandler) {
    popup.removeEventListener('click', existingHandler);
    if (popup.__mouseDownHandler) {
      popup.removeEventListener('mousedown', popup.__mouseDownHandler);
    }
  }

  // Prevent focus loss from the active element when clicking buttons
  const mouseDownHandler = (e: Event) => {
    const target = e.target as HTMLElement;
    const button = target.closest('button');
    if (button) {
      // Prevent focus shift
      e.preventDefault();
    }
  };

  // Create and store new handler
  const clickHandler = (e: Event) => {
    const target = e.target as HTMLElement;
    const button = target.closest('button');
    if (!button) return;

    const buttonId = button.id;
    console.log('[FloatingPopup] Button clicked:', buttonId, {
      currentContent: currentContent?.substring(0, 50),
      isComplete,
      hasContext: !!currentContext,
    });

    // Also prevent default here just in case
    e.preventDefault();
    e.stopPropagation();

    if (buttonId === 'btn-replace') {
      handleReplace();
    } else if (buttonId === 'btn-copy') {
      handleCopy();
    } else if (buttonId === 'btn-dismiss') {
      removeFloatingResponsePopup();
    }
  };

  popup.__clickHandler = clickHandler;
  popup.__mouseDownHandler = mouseDownHandler;
  popup.addEventListener('mousedown', mouseDownHandler);
  popup.addEventListener('click', clickHandler);
}

function attachDismissHandler(button: HTMLButtonElement): void {
  button.dataset.noDrag = 'true';
  button.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
  });
  button.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    removeFloatingResponsePopup();
  });
}

async function handleReplace(): Promise<void> {
  console.log('[FloatingPopup] handleReplace:', {
    hasContext: !!currentContext,
    contentLength: currentContent?.length,
    targetId: currentContext?.targetElementId,
  });

  if (!currentContext || !currentContent) {
    console.warn('[FloatingPopup] Cannot replace - missing context or content');
    return;
  }

  const result = await replaceSelectedText(currentContext, currentContent);
  console.log('[FloatingPopup] Replace result:', result);

  if (result.success) {
    showSuccessNotice('Text replaced');
  } else if (result.copiedToClipboard) {
    showSuccessNotice('Copied to clipboard');
  } else {
    showFloatingResponseError(result.error || 'Failed to replace text');
  }
}

async function handleCopy(): Promise<void> {
  console.log('[FloatingPopup] handleCopy:', { contentLength: currentContent?.length });

  if (!currentContent) {
    console.warn('[FloatingPopup] Cannot copy - no content');
    return;
  }

  const success = await copyTextToClipboard(currentContent);
  console.log('[FloatingPopup] Copy success:', success);

  if (success) {
    showSuccessNotice('Copied to clipboard');
  } else {
    showFloatingResponseError('Failed to copy to clipboard');
  }
}

function getStyles(): string {
  return `
    .popup {
      width: 380px;
      max-height: min(360px, calc(100vh - 20px));
      display: flex;
      flex-direction: column;
      background: rgba(255, 255, 255, 0.98);
      border-radius: 16px;
      box-shadow: 0 18px 48px rgba(15, 23, 42, 0.2), 0 4px 14px rgba(15, 23, 42, 0.1);
      border: 1px solid rgba(15, 23, 42, 0.08);
      overflow: hidden;
      backdrop-filter: blur(16px);
      animation: slideIn 0.18s ease-out;
      color: #0f172a;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(-8px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 10px 9px 12px;
      border-bottom: 1px solid rgba(15, 23, 42, 0.07);
      cursor: grab;
      user-select: none;
      flex-shrink: 0;
    }

    .header:active { cursor: grabbing; }

    .header-title {
      min-width: 0;
      font-size: 12px;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 7px;
      color: #334155;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 7px;
      background: #2563eb;
      color: white;
      font-size: 9px;
      font-weight: 800;
      letter-spacing: -0.02em;
      flex-shrink: 0;
    }

    .dismiss-btn {
      width: 26px;
      height: 26px;
      background: transparent;
      border: none;
      color: #64748b;
      cursor: pointer;
      border-radius: 8px;
      transition: background 0.15s, color 0.15s;
      font-size: 15px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .dismiss-btn:hover { background: #f1f5f9; color: #0f172a; }

    .content {
      padding: 13px 15px;
      flex: 0 1 auto;
      min-height: 0;
      overflow-y: auto;
      font-size: 13px;
      line-height: 1.55;
      color: #334155;
    }

    .content-text { white-space: pre-wrap; word-break: break-word; }

    .loading {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 18px 16px 10px;
      color: #64748b;
      font-size: 13px;
    }

    .loading-stack { display: flex; flex-direction: column; gap: 8px; }

    .loading-note {
      margin: 0;
      padding: 0 16px 14px;
      font-size: 11px;
      line-height: 1.45;
      color: #64748b;
    }

    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid #dbeafe;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      flex-shrink: 0;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .streaming-indicator {
      display: inline-block;
      width: 6px;
      height: 14px;
      background: #2563eb;
      border-radius: 2px;
      margin-left: 2px;
      animation: blink 0.8s infinite;
    }

    @keyframes blink { 50% { opacity: 0.25; } }

    .actions {
      display: flex;
      gap: 7px;
      padding: 9px 10px;
      border-top: 1px solid rgba(15, 23, 42, 0.07);
      background: rgba(248, 250, 252, 0.76);
      flex-shrink: 0;
    }

    .action-btn {
      min-height: 30px;
      padding: 6px 10px;
      border: none;
      border-radius: 9px;
      font-size: 12px;
      font-weight: 650;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.15s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }

    .action-btn:active:not(:disabled) { transform: scale(0.98); }
    .action-btn:disabled { opacity: 0.48; cursor: not-allowed; }

    .btn-primary {
      flex: 1.2;
      background: #2563eb;
      color: white;
    }

    .btn-primary:hover:not(:disabled) { background: #1d4ed8; }

    .btn-secondary {
      flex: 1;
      background: white;
      color: #334155;
      border: 1px solid #e2e8f0;
    }

    .btn-secondary:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; }

    .error {
      margin: 12px;
      padding: 10px 12px;
      color: #b91c1c;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 10px;
      font-size: 12px;
      line-height: 1.45;
    }

    .success {
      padding: 22px 18px;
      text-align: center;
      color: #059669;
      font-size: 13px;
      font-weight: 650;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    .kbd {
      display: inline-flex;
      align-items: center;
      min-height: 16px;
      padding: 1px 4px;
      font-size: 10px;
      font-family: ui-monospace, monospace;
      background: rgba(255, 255, 255, 0.22);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 4px;
      margin-left: 2px;
    }

    @media (prefers-color-scheme: dark) {
      .popup {
        background: rgba(15, 23, 42, 0.97);
        border-color: rgba(148, 163, 184, 0.16);
        color: #f8fafc;
      }
      .header { border-color: rgba(148, 163, 184, 0.14); }
      .header-title { color: #cbd5e1; }
      .dismiss-btn { color: #94a3b8; }
      .dismiss-btn:hover { background: #1e293b; color: #f8fafc; }
      .content { color: #cbd5e1; }
      .loading, .loading-note { color: #94a3b8; }
      .actions { background: rgba(2, 6, 23, 0.42); border-color: rgba(148, 163, 184, 0.14); }
      .btn-secondary { background: #1e293b; color: #cbd5e1; border-color: #334155; }
      .btn-secondary:hover:not(:disabled) { background: #334155; border-color: #475569; }
      .error { background: rgba(69, 10, 10, 0.72); color: #fca5a5; border-color: rgba(248, 113, 113, 0.28); }
      .spinner { border-color: #1e3a8a; border-top-color: #60a5fa; }
    }
  `;
}

function createHeader(): HTMLDivElement {
  const header = document.createElement('div');
  header.className = 'header';

  const title = document.createElement('span');
  title.className = 'header-title';

  const brand = document.createElement('span');
  brand.className = 'brand-mark';
  brand.textContent = 'DM';
  title.appendChild(brand);
  title.appendChild(document.createTextNode('AI Response'));

  const dismissBtn = document.createElement('button');
  dismissBtn.className = 'dismiss-btn';
  dismissBtn.id = 'btn-dismiss';
  dismissBtn.title = 'Dismiss (Esc)';
  dismissBtn.textContent = '✕';
  attachDismissHandler(dismissBtn);

  header.appendChild(title);
  header.appendChild(dismissBtn);

  return header;
}

function renderLoadingState(popup: HTMLElement): void {
  const loadingStack = document.createElement('div');
  loadingStack.className = 'loading-stack';

  const loading = document.createElement('div');
  loading.className = 'loading';

  const spinner = document.createElement('div');
  spinner.className = 'spinner';

  const text = document.createElement('span');
  text.textContent = 'Generating response...';

  loading.appendChild(spinner);
  loading.appendChild(text);

  const note = document.createElement('p');
  note.className = 'loading-note';
  note.textContent =
    'If this gets stuck, you can close this popup with the X or Esc and continue working. You can retry the action from chat if needed.';

  const actions = document.createElement('div');
  actions.className = 'actions';

  const dismissBtn = document.createElement('button');
  dismissBtn.className = 'action-btn btn-secondary';
  dismissBtn.id = 'btn-dismiss';
  dismissBtn.textContent = 'Close popup';
  attachDismissHandler(dismissBtn);
  actions.appendChild(dismissBtn);

  loadingStack.appendChild(loading);
  loadingStack.appendChild(note);

  popup.replaceChildren(createHeader(), loadingStack, actions);
}

function renderContentState(
  popup: HTMLElement,
  content: string,
  status: 'streaming' | 'complete'
): void {
  const isStreaming = status === 'streaming';

  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'content';

  const contentText = document.createElement('div');
  contentText.className = 'content-text';
  contentText.textContent = content;

  if (isStreaming) {
    const streamingIndicator = document.createElement('span');
    streamingIndicator.className = 'streaming-indicator';
    contentText.appendChild(streamingIndicator);
  }

  contentWrapper.appendChild(contentText);

  const actions = document.createElement('div');
  actions.className = 'actions';

  const replaceBtn = document.createElement('button');
  replaceBtn.className = 'action-btn btn-primary';
  replaceBtn.id = 'btn-replace';
  replaceBtn.disabled = isStreaming;
  replaceBtn.appendChild(document.createTextNode('Replace'));
  const kbd = document.createElement('span');
  kbd.className = 'kbd';
  kbd.textContent = '↵';
  replaceBtn.appendChild(kbd);

  const copyBtn = document.createElement('button');
  copyBtn.className = 'action-btn btn-secondary';
  copyBtn.id = 'btn-copy';
  copyBtn.disabled = isStreaming;
  copyBtn.textContent = 'Copy';

  actions.appendChild(replaceBtn);
  actions.appendChild(copyBtn);

  popup.replaceChildren(createHeader(), contentWrapper, actions);
}

function renderErrorState(popup: HTMLElement, error: string): void {
  const errorBlock = document.createElement('div');
  errorBlock.className = 'error';
  errorBlock.textContent = error;

  const actions = document.createElement('div');
  actions.className = 'actions';

  const dismissBtn = document.createElement('button');
  dismissBtn.className = 'action-btn btn-secondary';
  dismissBtn.id = 'btn-dismiss';
  dismissBtn.textContent = 'Dismiss';
  actions.appendChild(dismissBtn);

  popup.replaceChildren(createHeader(), errorBlock, actions);
}

function renderSuccessState(popup: HTMLElement, message: string): void {
  const successBlock = document.createElement('div');
  successBlock.className = 'success';
  successBlock.textContent = message;
  popup.replaceChildren(successBlock);
}
