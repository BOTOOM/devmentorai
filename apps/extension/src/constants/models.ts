export const DEFAULT_QUICK_ACTION_MODEL = 'gpt-6-luna';

export const GITHUB_COPILOT_ACCESS_PROVIDER = 'github-copilot';

export const REMOTE_MODEL_CATALOG_URL =
  'https://raw.githubusercontent.com/BOTOOM/devmentorai/model-catalog/catalogs/github-copilot-models.json';

const DEPRECATED_QUICK_ACTION_MODEL_REPLACEMENTS = new Map<string, string>([
  ['gpt-4.1', DEFAULT_QUICK_ACTION_MODEL],
  ['gpt-5-mini', DEFAULT_QUICK_ACTION_MODEL],
  ['gpt-5.4-mini', DEFAULT_QUICK_ACTION_MODEL],
  ['gpt-5.4', DEFAULT_QUICK_ACTION_MODEL],
  ['gpt-5.5', DEFAULT_QUICK_ACTION_MODEL],
  ['claude-3-5-haiku', 'claude-haiku-5.5'],
  ['claude-haiku-4.5', 'claude-haiku-5.5'],
  ['claude-3-5-sonnet', 'claude-haiku-5.5'],
  ['gemini-3.5-flash', 'gemini-4-hydrogen'],
  ['gemini-3.6-flash', 'gemini-4-hydrogen'],
  ['gemini-3.8-flash', 'gemini-4-hydrogen'],
  ['mai-code-1-flash', 'mai-code-2-flash'],
  ['mai-code-1-flash-picker', 'mai-code-2-flash'],
  ['mai-code-1.1-flash', 'mai-code-2-flash'],
  ['mai-code-2-flash-picker', 'mai-code-2-flash'],
]);

export const QUICK_ACTION_FAST_MODEL_ORDER = [
  DEFAULT_QUICK_ACTION_MODEL,
  'gpt-5.6-luna',
  'claude-haiku-5.5',
  'gemini-4-hydrogen',
  'mai-code-2-flash',
] as const;

export const QUICK_ACTION_MODEL_OPTIONS = [
  { value: DEFAULT_QUICK_ACTION_MODEL, label: 'GPT-6 Luna (Fast, no reasoning)' },
  { value: 'gpt-5.6-luna', label: 'GPT-5.6 Luna (Fast)' },
  { value: 'claude-haiku-5.5', label: 'Claude Haiku 5.5 (Fast)' },
  { value: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Fast)' },
  { value: 'mai-code-2-flash', label: 'MAI Code 2 Flash (Fast)' },
] as const;

export const FALLBACK_MODEL_CATALOG = [
  {
    id: DEFAULT_QUICK_ACTION_MODEL,
    name: 'GPT-6 Luna',
    provider: 'openai',
    accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
    available: true,
    isDefault: true,
    isRecommendedForQuickActions: true,
    pricingTier: 'cheap',
    description:
      'Lowest-cost GPT-6 model for fast, focused text edits, translations, and rewrites.',
    supportedReasoningEfforts: ['none', 'low', 'medium', 'high'],
  },
  {
    id: 'gpt-5.6-luna',
    name: 'GPT-5.6 Luna',
    provider: 'openai',
    accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
    available: true,
    isRecommendedForQuickActions: true,
    pricingTier: 'cheap',
    description: 'Low-cost GPT-5.6 model for fast, lightweight editing tasks.',
    supportedReasoningEfforts: ['low', 'medium', 'high'],
  },
  {
    id: 'claude-haiku-5.5',
    name: 'Claude Haiku 5.5',
    provider: 'anthropic',
    accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
    available: true,
    isRecommendedForQuickActions: true,
    pricingTier: 'cheap',
    description: 'Fast Claude model suited to simple writing transformations.',
    aliases: ['claude-haiku-4.5', 'claude-3-5-haiku'],
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    provider: 'google',
    accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
    available: true,
    isRecommendedForQuickActions: true,
    pricingTier: 'standard',
    description: 'Fast Gemini model for efficient agentic coding and multistep workflows.',
    aliases: ['gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.8-flash'],
  },
  {
    id: 'mai-code-2-flash',
    name: 'MAI Code 2 Flash',
    provider: 'microsoft',
    accessProvider: GITHUB_COPILOT_ACCESS_PROVIDER,
    available: true,
    isRecommendedForQuickActions: true,
    pricingTier: 'cheap',
    description: 'Fast MAI model for lightweight coding and text assistance.',
    aliases: [
      'mai-code-1-flash',
      'mai-code-1-flash-picker',
      'mai-code-1.1-flash',
      'mai-code-2-flash-picker',
    ],
    supportedReasoningEfforts: ['low', 'medium', 'high'],
  },
] satisfies Array<{
  id: string;
  name: string;
  provider: string;
  accessProvider: string;
  available: boolean;
  isDefault?: boolean;
  isRecommendedForQuickActions?: boolean;
  pricingTier: 'free' | 'cheap' | 'standard' | 'premium';
  description: string;
  aliases?: string[];
  supportedReasoningEfforts?: string[];
}>;

export function normalizeQuickActionModel(model?: string | null): string {
  const normalizedModel = model?.trim();

  if (!normalizedModel) {
    return DEFAULT_QUICK_ACTION_MODEL;
  }

  return DEPRECATED_QUICK_ACTION_MODEL_REPLACEMENTS.get(normalizedModel) || normalizedModel;
}
