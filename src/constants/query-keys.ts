export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },
  profiles: {
    all: ['profiles'] as const,
    lists: () => [...queryKeys.profiles.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.profiles.all, 'detail', id] as const,
  },
  accounts: {
    all: ['accounts'] as const,
    lists: () => [...queryKeys.accounts.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.accounts.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.accounts.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.accounts.details(), id] as const,
    statement: (id: string, filters?: Record<string, unknown>) =>
      [...queryKeys.accounts.detail(id), 'statement', filters ?? {}] as const,
  },
  transactions: {
    all: ['transactions'] as const,
    lists: () => [...queryKeys.transactions.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.transactions.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.transactions.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.transactions.details(), id] as const,
  },
  funds: {
    all: ['funds'] as const,
    lists: () => [...queryKeys.funds.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.funds.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.funds.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.funds.details(), id] as const,
    breakdown: (id: string) => [...queryKeys.funds.detail(id), 'breakdown'] as const,
    statement: (id: string, pagination?: Record<string, unknown>) =>
      [...queryKeys.funds.detail(id), 'statement', pagination ?? {}] as const,
  },
  sharedFunds: {
    all: ['shared-funds'] as const,
    lists: () => [...queryKeys.sharedFunds.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.sharedFunds.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.sharedFunds.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.sharedFunds.details(), id] as const,
  },
  people: {
    all: ['people'] as const,
    lists: () => [...queryKeys.people.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.people.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.people.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.people.details(), id] as const,
    debtSummary: (id: string) => [...queryKeys.people.detail(id), 'debt-summary'] as const,
    transactions: (id: string, filters?: Record<string, unknown>) =>
      [...queryKeys.people.detail(id), 'transactions', filters ?? {}] as const,
  },
  categories: {
    all: ['categories'] as const,
    lists: () => [...queryKeys.categories.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.categories.lists(), filters ?? {}] as const,
    detail: (slug: string) => [...queryKeys.categories.all, 'detail', slug] as const,
  },
  tags: {
    all: ['tags'] as const,
    lists: () => [...queryKeys.tags.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.tags.lists(), filters ?? {}] as const,
    detail: (slug: string) => [...queryKeys.tags.all, 'detail', slug] as const,
  },
  places: {
    all: ['places'] as const,
    lists: () => [...queryKeys.places.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.places.lists(), filters ?? {}] as const,
    detail: (id: string) => [...queryKeys.places.all, 'detail', id] as const,
  },
  collections: {
    all: ['collections'] as const,
    lists: () => [...queryKeys.collections.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.collections.lists(), filters ?? {}] as const,
    focus: () => [...queryKeys.collections.all, 'focus'] as const,
    detail: (id: string) => [...queryKeys.collections.all, 'detail', id] as const,
    summary: (id: string) => [...queryKeys.collections.detail(id), 'summary'] as const,
  },
  templates: {
    all: ['templates'] as const,
    lists: () => [...queryKeys.templates.all, 'list'] as const,
    list: (filters?: Record<string, unknown>) =>
      [...queryKeys.templates.lists(), filters ?? {}] as const,
    detail: (id: string) => [...queryKeys.templates.all, 'detail', id] as const,
  },
  dashboard: {
    all: ['dashboard'] as const,
    summary: () => [...queryKeys.dashboard.all, 'summary'] as const,
  },
  reports: {
    all: ['reports'] as const,
    summary: (filters?: Record<string, unknown>) =>
      [...queryKeys.reports.all, 'summary', filters ?? {}] as const,
  },
  reference: {
    all: ['reference'] as const,
    countries: (all?: boolean) => [...queryKeys.reference.all, 'countries', { all }] as const,
    currencies: () => [...queryKeys.reference.all, 'currencies'] as const,
    regions: () => [...queryKeys.reference.all, 'regions'] as const,
  },
  health: {
    all: ['health'] as const,
    status: () => [...queryKeys.health.all, 'status'] as const,
  },
} as const;
