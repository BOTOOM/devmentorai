/**
 * Selection Toolbar Component
 * Quick action toolbar that appears when text is selected
 */

let toolbarContainer: HTMLDivElement | null = null;

interface QuickAction {
  id: string;
  icon: string;
  tooltip: string;
}

const svg = (body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'explain',
    icon: svg(
      '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>'
    ),
    tooltip: 'Explain',
  },
  {
    id: 'translate',
    icon: svg(
      '<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>'
    ),
    tooltip: 'Translate',
  },
  {
    id: 'rewrite',
    icon: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    tooltip: 'Rewrite',
  },
  {
    id: 'fix_grammar',
    icon: svg('<path d="m5 15 4 4L19 9"/><path d="M4 5h8"/><path d="M4 9h5"/>'),
    tooltip: 'Fix grammar',
  },
  {
    id: 'summarize',
    icon: svg(
      '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v5h5"/><path d="M8 13h8"/><path d="M8 17h5"/>'
    ),
    tooltip: 'Summarize',
  },
];

const toneIcon = svg('<path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/>');
const chatIcon = svg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>');

export function createSelectionToolbar(
  x: number,
  y: number,
  selectedText: string,
  onAction: (action: string) => void
) {
  removeSelectionToolbar();

  toolbarContainer = document.createElement('div');
  toolbarContainer.id = 'devmentorai-selection-toolbar';
  toolbarContainer.style.cssText = `
    position: fixed;
    z-index: 2147483647;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, sans-serif;
  `;

  const shadow = toolbarContainer.attachShadow({ mode: 'closed' });

  const styles = document.createElement('style');
  styles.textContent = `
    .toolbar {
      display: flex;
      align-items: center;
      gap: 2px;
      padding: 4px;
      background: rgba(255, 255, 255, 0.96);
      border: 1px solid rgba(15, 23, 42, 0.08);
      border-radius: 14px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16), 0 2px 8px rgba(15, 23, 42, 0.08);
      backdrop-filter: blur(14px);
      animation: fadeIn 0.14s ease-out;
      color: #334155;
    }

    @media (prefers-color-scheme: dark) {
      .toolbar {
        background: rgba(30, 41, 59, 0.96);
        border-color: rgba(148, 163, 184, 0.18);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.42), 0 2px 8px rgba(0, 0, 0, 0.2);
        color: #cbd5e1;
      }
      .action-btn:hover { background: rgba(51, 65, 85, 0.9); color: #f8fafc; }
      .divider { background: rgba(71, 85, 105, 0.85); }
      .tone-menu { background: rgba(30, 41, 59, 0.98); border-color: rgba(148, 163, 184, 0.18); }
      .tone-item { color: #cbd5e1; }
      .tone-item:hover { background: rgba(51, 65, 85, 0.9); }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(4px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .brand {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      margin-right: 2px;
      border-radius: 9px;
      background: #2563eb;
      color: white;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: -0.02em;
      flex-shrink: 0;
    }

    .action-btn {
      width: 30px;
      height: 30px;
      border: none;
      border-radius: 9px;
      background: transparent;
      color: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.15s, color 0.15s, transform 0.15s;
      position: relative;
      flex-shrink: 0;
    }

    .action-btn svg { width: 16px; height: 16px; }
    .action-btn:hover { background: #f1f5f9; color: #0f172a; }
    .action-btn:active { transform: scale(0.96); }

    .action-btn .tooltip {
      position: absolute;
      top: calc(100% + 7px);
      left: 50%;
      transform: translateX(-50%);
      padding: 4px 7px;
      background: #0f172a;
      color: white;
      border-radius: 6px;
      font-size: 11px;
      line-height: 1;
      white-space: nowrap;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.15s, visibility 0.15s;
      pointer-events: none;
    }

    .action-btn:hover .tooltip { opacity: 1; visibility: visible; }

    .divider {
      width: 1px;
      height: 20px;
      background: #e2e8f0;
      margin: 0 3px;
      flex-shrink: 0;
    }

    .primary-btn {
      background: #2563eb;
      color: white;
    }
    .primary-btn:hover { background: #1d4ed8; color: white; }

    .tone-container { position: relative; }

    .tone-menu {
      position: absolute;
      bottom: calc(100% + 9px);
      right: 0;
      padding: 5px;
      background: rgba(255, 255, 255, 0.98);
      border: 1px solid rgba(15, 23, 42, 0.08);
      border-radius: 12px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);
      display: none;
      min-width: 148px;
      z-index: 100;
    }

    .tone-menu.drop-down { bottom: auto; top: calc(100% + 9px); }
    .tone-menu.visible { display: block; animation: fadeIn 0.14s ease-out; }

    .tone-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 7px 9px;
      border: none;
      background: transparent;
      text-align: left;
      font-size: 12px;
      font-weight: 500;
      cursor: pointer;
      border-radius: 8px;
      color: #334155;
      transition: background 0.1s;
    }

    .tone-item:hover { background: #f1f5f9; }
    .tone-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      flex-shrink: 0;
    }
  `;

  const toolbar = document.createElement('div');
  toolbar.className = 'toolbar';

  const brand = document.createElement('span');
  brand.className = 'brand';
  brand.textContent = 'DM';
  toolbar.appendChild(brand);

  for (const action of QUICK_ACTIONS) {
    const btn = document.createElement('button');
    btn.className = 'action-btn';
    btn.innerHTML = action.icon;
    btn.setAttribute('aria-label', action.tooltip);

    const tooltip = document.createElement('span');
    tooltip.className = 'tooltip';
    tooltip.textContent = action.tooltip;
    btn.appendChild(tooltip);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onAction(action.id);
    });
    toolbar.appendChild(btn);
  }

  const divider = document.createElement('div');
  divider.className = 'divider';
  toolbar.appendChild(divider);

  const toneContainer = document.createElement('div');
  toneContainer.className = 'tone-container';

  const toneBtn = document.createElement('button');
  toneBtn.className = 'action-btn';
  toneBtn.innerHTML = toneIcon;
  toneBtn.setAttribute('aria-label', 'Change tone');
  const toneTooltip = document.createElement('span');
  toneTooltip.className = 'tooltip';
  toneTooltip.textContent = 'Change tone';
  toneBtn.appendChild(toneTooltip);

  const toneMenu = document.createElement('div');
  toneMenu.className = 'tone-menu';

  const tones = [
    { id: 'casual', color: '#10b981', label: 'Casual' },
    { id: 'technical', color: '#64748b', label: 'Technical' },
    { id: 'friendly', color: '#f59e0b', label: 'Friendly' },
    { id: 'professional', color: '#2563eb', label: 'Professional' },
    { id: 'concise', color: '#8b5cf6', label: 'Concise' },
  ];

  for (const tone of tones) {
    const item = document.createElement('button');
    item.className = 'tone-item';

    const dot = document.createElement('span');
    dot.className = 'tone-dot';
    dot.style.background = tone.color;
    item.appendChild(dot);
    item.appendChild(document.createTextNode(tone.label));
    item.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onAction(`rewrite_${tone.id}`);
    });
    toneMenu.appendChild(item);
  }

  toneBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isVisible = toneMenu.classList.contains('visible');

    if (!isVisible) {
      const btnRect = toneBtn.getBoundingClientRect();
      const menuHeight = 220;
      const spaceAbove = btnRect.top;

      if (spaceAbove < menuHeight) {
        toneMenu.classList.add('drop-down');
      } else {
        toneMenu.classList.remove('drop-down');
      }
    }

    toneMenu.classList.toggle('visible');

    if (!isVisible) {
      setTimeout(() => {
        const closeHandler = (event: Event) => {
          if (!toneMenu.contains(event.target as Node) && !toneBtn.contains(event.target as Node)) {
            toneMenu.classList.remove('visible');
            document.removeEventListener('click', closeHandler);
          }
        };
        document.addEventListener('click', closeHandler);
      }, 0);
    }
  });

  toneContainer.appendChild(toneBtn);
  toneContainer.appendChild(toneMenu);
  toolbar.appendChild(toneContainer);

  const chatBtn = document.createElement('button');
  chatBtn.className = 'action-btn primary-btn';
  chatBtn.innerHTML = chatIcon;
  chatBtn.setAttribute('aria-label', 'Open chat');
  const chatTooltip = document.createElement('span');
  chatTooltip.className = 'tooltip';
  chatTooltip.textContent = 'Open chat';
  chatBtn.appendChild(chatTooltip);
  chatBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    chrome.runtime.sendMessage({
      type: 'OPEN_SIDE_PANEL_WITH_TEXT',
      selectedText,
    });
    removeSelectionToolbar();
  });
  toolbar.appendChild(chatBtn);

  shadow.appendChild(styles);
  shadow.appendChild(toolbar);
  document.body.appendChild(toolbarContainer);

  positionToolbar(x, y);
}

export function removeSelectionToolbar() {
  if (toolbarContainer) {
    toolbarContainer.remove();
    toolbarContainer = null;
  }
}

function positionToolbar(x: number, y: number) {
  if (!toolbarContainer) return;

  const toolbarWidth = 272;
  const toolbarHeight = 38;

  let left = x - toolbarWidth / 2;
  let top = y - toolbarHeight - 12;

  const padding = 10;
  const maxX = window.innerWidth - toolbarWidth - padding;
  const maxY = window.innerHeight - toolbarHeight - padding;

  left = Math.max(padding, Math.min(left, maxX));
  top = Math.max(padding, Math.min(top, maxY));

  if (top < padding) {
    top = y + 20;
  }

  toolbarContainer.style.left = `${left}px`;
  toolbarContainer.style.top = `${top}px`;
}
