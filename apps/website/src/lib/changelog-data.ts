export type ChangelogTrack = 'extension' | 'backend';

export interface ChangelogEntry {
  track: ChangelogTrack;
  version: string;
  tag: string;
  releasedAt: string;
  headline: string;
  summary: string;
  highlights: string[];
  fixes?: string[];
  releaseUrl: string;
}

export const CHANGELOG_DATA: Record<ChangelogTrack, ChangelogEntry[]> = {
  extension: [
    {
      track: 'extension',
      version: '1.13.0',
      tag: 'ext-v1.13.0',
      releasedAt: '2026-12-30',
      headline: 'Quick actions move to the current fast Copilot models',
      summary:
        'Retired Copilot models are replaced automatically, so quick actions keep working with currently supported fast models instead of failing with unavailable model errors.',
      highlights: [
        'GPT-6 Luna is now the default quick action model and supports running quick actions without reasoning.',
        'Claude Haiku 5.5, Gemini 4 Hydrogen, and MAI Code 2 Flash replace the retired Haiku 4.5, Gemini Flash, and MAI Code 1.x Flash options.',
        'Deprecated saved selections are normalized when settings are saved, so the model shown in Settings matches the model used by quick actions.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.13.0',
    },
    {
      track: 'extension',
      version: '1.12.1',
      tag: 'ext-v1.12.1',
      releasedAt: '2026-12-15',
      headline: 'The extension now asks Chrome for fewer permissions',
      summary:
        'This patch removes a redundant browser permission while keeping the same quick action and page-context functionality.',
      highlights: [
        'Chrome no longer asks for the separate tabs permission because the existing host access already covers what the extension needs.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.12.1',
    },
    {
      track: 'extension',
      version: '1.12.0',
      tag: 'ext-v1.12.0',
      releasedAt: '2026-12-15',
      headline: 'A modernized extension interface',
      summary:
        'The extension interface was refreshed and polished, with a couple of reliability fixes for attachments and floating quick-action results.',
      highlights: [
        'The side panel and extension screens now use the modernized interface styling.',
        'Draft image limits are enforced consistently even when attachments finish processing at different times.',
        'Floating response actions remain visible instead of becoming unreachable.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.12.0',
    },
    {
      track: 'extension',
      version: '1.11.1',
      tag: 'ext-v1.11.1',
      releasedAt: '2026-12-15',
      headline: 'Copilot compatibility and clearer authentication errors',
      summary:
        'This patch restores compatibility with the Copilot runtime and makes authentication failures easier to understand.',
      highlights: [
        'GitHub token precedence is preserved when several authentication sources are configured.',
        'Copilot runtime compatibility was restored for affected installations.',
        'Copilot initialization errors are sanitized before being shown, avoiding confusing or sensitive implementation details.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.11.1',
    },
    {
      track: 'extension',
      version: '1.11.0',
      tag: 'ext-v1.11.0',
      releasedAt: '2026-10-08',
      headline: 'Quick actions are faster on models that support no reasoning',
      summary:
        'Quick actions now turn reasoning off by default when the selected model supports that mode, making small edits and translations faster.',
      highlights: [
        'Models that support a none reasoning effort use it automatically for quick actions.',
        'The reasoning setting is applied consistently when the Writing Assistant session is created or reused.',
        'The selection toolbar layout was fixed so controls keep their intended size.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.11.0',
    },
    {
      track: 'extension',
      version: '1.10.1',
      tag: 'ext-v1.10.1',
      releasedAt: '2026-10-02',
      headline: 'Quick action results now show up in the side panel right away',
      summary:
        'Quick actions save their work in your Writing Assistant session. This release makes sure those messages actually appear in the side panel, even in long conversations, without disturbing what you are typing.',
      highlights: [
        'After a quick action finishes, the side panel refreshes the Writing Assistant session on its own, so the new request and its answer appear without reopening the panel.',
        'Long sessions now open on your most recent messages instead of the oldest ones, so new quick action results are never hidden behind older history.',
        'The refresh is silent: the text you are typing in the chat box and your pending attachments stay exactly where they were.',
      ],
      fixes: [
        'The extension no longer creates a duplicate Writing Assistant session when you have many sessions.',
        'Older, slower reloads can no longer overwrite a newer view of the conversation.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.10.1',
    },
    {
      track: 'extension',
      version: '1.10.0',
      tag: 'ext-v1.10.0',
      releasedAt: '2026-10-02',
      headline: 'Talk to the backend through Native Messaging, without an open local port',
      summary:
        'The extension can now use Chrome Native Messaging end to end. Pick it in Settings and chats, streaming replies, and cancel all work through the native host instead of HTTP.',
      highlights: [
        'Choose "Native Messaging" under Settings → Advanced → Communication Mode and every request, including streamed answers, goes through the native host.',
        'Replies still arrive word by word, and the Stop button cancels the answer in Native Messaging mode too.',
        'You can switch back to "HTTP Server" at any time; the native connection closes cleanly once pending requests finish.',
      ],
      fixes: [
        'Accented letters, emoji, and other non-English text no longer get garbled while streaming over Native Messaging.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.10.0',
    },
    {
      track: 'extension',
      version: '1.9.0',
      tag: 'ext-v1.9.0',
      releasedAt: '2026-07-21',
      headline: 'A chat that is easier to read and easier to write in',
      summary:
        'This release polishes the everyday chat experience: answers are rendered as proper Markdown and the message box grows with what you type.',
      highlights: [
        'Assistant replies now render as Markdown, so headings, lists, tables, and code blocks look the way they were meant to.',
        'The chat input grows automatically as you type longer prompts, so you can review everything before sending.',
      ],
      fixes: [
        'Long lines of code now stay inside the chat bubble and scroll horizontally instead of stretching the side panel.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.9.0',
    },
    {
      track: 'extension',
      version: '1.8.0',
      tag: 'ext-v1.8.0',
      releasedAt: '2026-07-06',
      headline: 'Quick actions now pick the fastest available model automatically',
      summary:
        'This release overhauls how quick actions choose a model: it caches which models are actually available to you, adds a new fast model, and avoids sending requests with a model you can no longer use.',
      highlights: [
        'Quick actions (like translating or tweaking text) now resolve the fastest available model dynamically instead of relying on a fixed list, so lightweight tasks stay fast.',
        'The extension now caches your available models locally and refreshes them about once a day, falling back gracefully to the last known list (or a built-in one) if you are offline.',
        "Added the new MAI-Code-1-Flash model, along with support for turning reasoning off entirely ('none') on models like GPT-5.4 Mini.",
      ],
      fixes: ['Fixed a dependency conflict that could prevent the local dev server from starting.'],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.8.0',
    },
    {
      track: 'extension',
      version: '1.7.1',
      tag: 'ext-v1.7.1',
      releasedAt: '2026-06-24',
      headline: 'Routine dependency and security maintenance',
      summary:
        'This release focused on keeping dependencies current and patching known vulnerabilities rather than adding new features.',
      highlights: [
        'Dependencies and security overrides were updated to mitigate a large batch of known vulnerabilities.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.7.1',
    },
    {
      track: 'extension',
      version: '1.7.0',
      tag: 'ext-v1.7.0',
      releasedAt: '2026-06-24',
      headline: 'Groundwork for smarter quick actions, smoother Firefox installs',
      summary:
        'This release laid the groundwork for the improved quick-action model selection that followed, and fixed a couple of Firefox packaging issues.',
      highlights: [
        'Added baseline model constants and default quick action models, paving the way for the dynamic model selection introduced in a later release.',
        'The default model for new sessions was migrated from the deprecated GPT-4.1 to GPT-5 Mini.',
      ],
      fixes: [
        'Fixed the Firefox build so public files like icons are copied correctly into the packaged extension.',
        'Removed an invalid Firefox manifest setting that could block installation.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.7.0',
    },
    {
      track: 'extension',
      version: '1.6.0',
      tag: 'ext-v1.6.0',
      releasedAt: '2026-04-13',
      headline: 'You can now fine-tune Copilot responses from the browser',
      summary:
        'This release makes the extension feel much more flexible and polished by adding easier model controls, optional reasoning depth, and a long list of stability improvements.',
      highlights: [
        'A new model switch flow makes it easier to change how the assistant responds without leaving the browser workflow.',
        'Supported models can now use reasoning effort controls, so you can choose between faster answers and deeper thinking.',
        'The extension became more reliable overall thanks to fixes across hooks, components, utilities, and entry points.',
      ],
      fixes: [
        'Accessibility, build-output, and type-safety fixes made everyday use feel more stable and predictable.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.6.0',
    },
    {
      track: 'extension',
      version: '1.5.0',
      tag: 'ext-v1.5.0',
      releasedAt: '2026-02-27',
      headline: 'Images are now first-class in chat',
      summary:
        'This release made image-based conversations much smoother, from upload flow to screenshot quality and clearer error feedback.',
      highlights: [
        'Chat now handles image attachments more smoothly, including the pre-upload flow behind the scenes.',
        'The side panel and chat experience now explain image-related issues more clearly when something goes wrong.',
        'Screenshot quality was improved so visual context is more useful when you ask for help.',
      ],
      fixes: ['Small screenshot-handling fixes improved reliability during capture and upload.'],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.5.0',
    },
    {
      track: 'extension',
      version: '1.4.0',
      tag: 'ext-v1.4.0',
      releasedAt: '2026-02-20',
      headline: 'Ongoing chats became safer and less disruptive',
      summary:
        'This update focused on reducing accidental friction mid-conversation and making generated text behave more naturally in your editor.',
      highlights: [
        'Suggested text can now be inserted at the cursor instead of overwriting the whole draft.',
        'Session recovery became more resilient when the backend temporarily loses track of an active chat.',
        'The chat flow was guarded against accidental model mismatches once a conversation had already started.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.4.0',
    },
    {
      track: 'extension',
      version: '1.3.0',
      tag: 'ext-v1.3.0',
      releasedAt: '2026-02-19',
      headline: 'You can now point the extension to your own backend URL',
      summary:
        'This made it easier to use DevMentorAI with custom local setups instead of being locked to a single default backend address.',
      highlights: [
        'A configurable backend URL made it easier to connect the extension to custom or relocated backend instances.',
        'The release also helped more advanced users work with flexible local setups such as Docker-based backend environments.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.3.0',
    },
    {
      track: 'extension',
      version: '1.2.0',
      tag: 'ext-v1.2.0',
      releasedAt: '2026-02-19',
      headline: 'Choosing the right model became much easier',
      summary:
        'The extension started giving you more context when picking models and made account visibility clearer at a glance.',
      highlights: [
        'Model search and pricing tiers made it faster to compare options before starting a session.',
        'Account status became easier to understand from the extension UI.',
        'Firefox behavior became smoother with better browser compatibility and side panel handling.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.2.0',
    },
    {
      track: 'extension',
      version: '1.1.5',
      tag: 'ext-v1.1.5',
      releasedAt: '2026-02-19',
      headline: 'Foundation update for the next extension improvements',
      summary:
        'The published notes for this version were mostly about groundwork rather than a big user-facing feature drop.',
      highlights: [
        'This release mainly prepared the platform for upcoming account, model, and session improvements.',
        'No major new extension workflow was highlighted in the published release notes.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/ext-v1.1.5',
    },
  ],
  backend: [
    {
      track: 'backend',
      version: '1.13.0',
      tag: 'backend-v1.13.0',
      releasedAt: '2026-12-30',
      headline: 'Copilot SDK v2 and current model support',
      summary:
        'The backend migrates to Copilot SDK v2, updates model defaults for retired Copilot models, and keeps Docker-based Copilot authentication working.',
      highlights: [
        'Copilot SDK v2 is now used for backend model sessions.',
        'GPT-6 Luna is the new default fallback model, with current fast-model replacements such as Claude Haiku 5.5, Gemini 4 Hydrogen, and MAI Code 2 Flash.',
        'Conversation context is preserved when a model switch compacts the session.',
        'Docker Copilot CLI version detection and device-code login compatibility were repaired.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.13.0',
    },
    {
      track: 'backend',
      version: '1.11.1',
      tag: 'backend-v1.11.1',
      releasedAt: '2026-12-15',
      headline: 'Copilot runtime compatibility restored',
      summary:
        'This patch fixes Copilot startup compatibility and makes authentication behavior more predictable.',
      highlights: [
        'GitHub token precedence is preserved when multiple credentials are available.',
        'Copilot initialization errors are sanitized before reaching users.',
        'Affected Copilot runtime versions work again.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.11.1',
    },
    {
      track: 'backend',
      version: '1.11.0',
      tag: 'backend-v1.11.0',
      releasedAt: '2026-10-08',
      headline: 'More reliable Copilot setup in Docker and local installs',
      summary:
        'This release improves Copilot authentication and runtime validation, especially for Docker-based backend setups.',
      highlights: [
        'Docker setups can use the device-code flow for Copilot login inside the container.',
        'The backend doctor check now requires the Node.js version needed by the Copilot integration.',
        'The CLI now reports the real installed package version.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.11.0',
    },
    {
      track: 'backend',
      version: '1.10.1',
      tag: 'backend-v1.10.1',
      releasedAt: '2026-10-02',
      headline: 'Sessions now load your newest messages first',
      summary:
        'This patch fixes how the backend pages through long conversations, which is what kept recent quick action messages from showing up in the side panel.',
      highlights: [
        'Message history now returns the most recent page of a session first, so long chats and the Writing Assistant session always show what just happened.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.10.1',
    },
    {
      track: 'backend',
      version: '1.10.0',
      tag: 'backend-v1.10.0',
      releasedAt: '2026-10-02',
      headline: 'Connect the extension to the backend without opening a local port',
      summary:
        'This release ships a working Native Messaging host, so the browser can talk to the backend directly as a child process, with Windows support built in.',
      highlights: [
        'The backend package now includes a Native Messaging host that Chrome and Chromium can launch directly, with streaming replies and cancellation working just like over HTTP.',
        'On Windows, the host installer now registers itself for Chrome and Chromium automatically, and removes those entries again when you uninstall it.',
        'Native Messaging works alongside the regular HTTP server, so you can switch between the two from the extension settings at any time.',
      ],
      fixes: [
        'Running the server in the foreground no longer starts it twice and crashes with an "address already in use" error.',
        'Accented characters and other non-English text now stream correctly in Native Messaging mode.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.10.0',
    },
    {
      track: 'backend',
      version: '1.9.0',
      tag: 'backend-v1.9.0',
      releasedAt: '2026-10-02',
      headline: 'npx devmentorai-server now works on native Windows',
      summary:
        'This release fixes the Windows startup failure that kept the backend from launching in PowerShell, especially when your user folder has a space in its name.',
      highlights: [
        'Running npx devmentorai-server in PowerShell or Command Prompt now starts the backend correctly, with no WSL required.',
      ],
      fixes: [
        'Fixed a broken path to the server on Windows that made background startup fail its health check, especially when your user folder name contains spaces.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.9.0',
    },
    {
      track: 'backend',
      version: '1.8.0',
      tag: 'backend-v1.8.0',
      releasedAt: '2026-07-06',
      headline: "Smarter model validation and full support for 'no reasoning' mode",
      summary:
        'This release makes the backend check which Copilot models are actually available to you before starting a session, and adds full support for explicitly turning reasoning off on models that allow it.',
      highlights: [
        'The backend now validates that a requested model is actually available to your Copilot account before creating or switching a session, instead of failing later with an unclear error.',
        "Sessions and model switches now accept an explicit 'none' reasoning effort, so models like GPT-5.4 Mini that support disabling reasoning can do so.",
      ],
      fixes: ['Resolved a dependency conflict that could interfere with local development setups.'],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.8.0',
    },
    {
      track: 'backend',
      version: '1.7.2',
      tag: 'backend-v1.7.2',
      releasedAt: '2026-06-24',
      headline: 'More reliable Copilot CLI startup',
      summary:
        'This patch improved how the backend locates and launches the Copilot CLI, fixing startup issues some users hit in certain setups.',
      highlights: [
        'The backend now resolves the Copilot CLI path more robustly using platform-specific packages, fixing startup failures in some pnpm-based setups.',
        'Adjusted a dependency override so a required security library no longer gets silently downgraded.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.7.2',
    },
    {
      track: 'backend',
      version: '1.7.1',
      tag: 'backend-v1.7.1',
      releasedAt: '2026-06-24',
      headline: 'Routine dependency and security maintenance',
      summary:
        'This release focused on keeping dependencies current and patching known vulnerabilities rather than adding new features.',
      highlights: [
        'Dependencies and security overrides were updated to mitigate a large batch of known vulnerabilities.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.7.1',
    },
    {
      track: 'backend',
      version: '1.7.0',
      tag: 'backend-v1.7.0',
      releasedAt: '2026-06-24',
      headline: 'Sign in with a GitHub or Copilot token, and a refreshed default model',
      summary:
        'This release made it easier to run the backend without an interactive login and moved new sessions off a deprecated model.',
      highlights: [
        'The backend can now authenticate using a GITHUB_TOKEN or COPILOT_TOKEN environment variable, useful for headless or server setups.',
        'The default model for new sessions was migrated from the deprecated GPT-4.1 to GPT-5 Mini.',
      ],
      fixes: [
        'Fixed a path resolution issue that could prevent the Copilot CLI from being found when running under pnpm and tsx.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.7.0',
    },
    {
      track: 'backend',
      version: '1.6.0',
      tag: 'backend-v1.6.0',
      releasedAt: '2026-04-13',
      headline: 'Smarter sessions and better backend reliability',
      summary:
        'This backend release helps the browser assistant stay more dependable while adding better support for model changes and reasoning-aware Copilot sessions.',
      highlights: [
        'Session handling was improved so model switches and reasoning settings behave more smoothly behind the scenes.',
        'Compatibility work keeps the backend aligned with newer GitHub Copilot protocol and runtime expectations.',
        'CLI and service updates make the local engine that powers the browser experience more stable day to day.',
      ],
      fixes: [
        'Node and SDK compatibility improvements reduced setup friction and made local startup more dependable.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.6.0',
    },
    {
      track: 'backend',
      version: '1.5.0',
      tag: 'backend-v1.5.0',
      releasedAt: '2026-03-18',
      headline: 'Better compatibility with newer Copilot sessions',
      summary:
        'This release focused on keeping the local backend aligned with newer GitHub Copilot protocol changes so chats and tools stay reliable.',
      highlights: [
        'The Copilot SDK was updated to support protocol version 3.',
        'Runtime compatibility was improved so backend sessions behave more reliably in newer environments.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.5.0',
    },
    {
      track: 'backend',
      version: '1.4.1',
      tag: 'backend-v1.4.1',
      releasedAt: '2026-03-17',
      headline: 'More reliable startup on newer Node versions',
      summary:
        'This patch focused on backend startup stability for users running modern local Node environments.',
      highlights: [
        'The backend bundled the Copilot SDK to avoid strict ESM module resolution problems in Node 20+.',
        'That reduced setup friction and made local startup more dependable.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.4.1',
    },
    {
      track: 'backend',
      version: '1.4.0',
      tag: 'backend-v1.4.0',
      releasedAt: '2026-03-06',
      headline: 'A quieter backend release focused on stability',
      summary:
        'The published notes for this backend version did not call out major new user-facing backend workflows. It mostly sat inside a broader stabilization cycle.',
      highlights: [
        'No major end-user backend feature was highlighted in the published release notes for this version.',
        'This release mainly coincided with platform stabilization while newer capabilities rolled out across the product.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.4.0',
    },
    {
      track: 'backend',
      version: '1.3.0',
      tag: 'backend-v1.3.0',
      releasedAt: '2026-02-27',
      headline: 'The backend learned new web and image workflows',
      summary:
        'This release expanded what the local backend could handle for richer chat requests and smoother self-hosted setups.',
      highlights: [
        'Support was added for reading public web content during assisted workflows.',
        'Image pre-upload support was added for richer chat requests.',
        'Permission handling was updated for newer Copilot SDK behavior.',
        'Docker Compose support made local backend setup easier for users who prefer containerized workflows.',
      ],
      fixes: ['Image processing and compression were optimized to make uploads more efficient.'],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.3.0',
    },
    {
      track: 'backend',
      version: '1.2.3',
      tag: 'backend-v1.2.3',
      releasedAt: '2026-02-19',
      headline: 'Diagnostics and account handling got sturdier',
      summary:
        'This version focused on making the backend easier to operate and troubleshoot locally.',
      highlights: [
        'Account routes and model-management capabilities were expanded.',
        'CLI diagnostics and backend error handling were improved so problems are easier to understand.',
      ],
      releaseUrl: 'https://github.com/BOTOOM/devmentorai/releases/tag/backend-v1.2.3',
    },
  ],
};

export interface UpcomingChange {
  title: string;
  description: string;
}

export const UPCOMING_CHANGES: UpcomingChange[] = [];

export function getChangelogEntries(track: ChangelogTrack): ChangelogEntry[] {
  return CHANGELOG_DATA[track];
}

export function getLatestChangelogEntries(): Record<ChangelogTrack, ChangelogEntry> {
  return {
    extension: CHANGELOG_DATA.extension[0],
    backend: CHANGELOG_DATA.backend[0],
  };
}

export function formatChangelogDate(date: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}
