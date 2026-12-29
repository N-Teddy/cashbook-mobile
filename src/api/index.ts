import { type ApiResult, peek, request } from './client';
import type { paths } from './schema';

export { API_URL, ApiError, type ApiResult } from './client';

/**
 * Response `data` per endpoint. The OpenAPI document has no response schemas, so these are
 * written by hand as each screen is built, from the API's controllers. Unlisted endpoints give `unknown`.
 */
export interface ApiResponses {
  'post /auth/refresh': { accessToken: string; refreshToken: string };
  'post /auth/logout': null;
  'post /auth/logout-all': null;
  'post /auth/register': AuthResponse;
  'post /auth/login': AuthResponse;
  'post /auth/verify-email': AuthResponse;
  'post /auth/link-account': AuthResponse;
  'post /auth/resend-otp': null;
  'post /auth/forgot-password': null;
  'post /auth/verify-reset-code': { resetToken: string };
  'post /auth/reset-password': null;
  'get /profiles': Profile[];
  'post /profiles': Profile;
  'patch /profiles/{id}': Profile;
  'post /profiles/{id}/avatar': Profile;
  'delete /profiles/{id}': null;
  'post /profiles/{id}/set-default': Profile;
  'post /profiles/{id}/verify-pin': { valid: boolean; unlockToken?: string };
  'post /profiles/{id}/change-pin': null;
  'post /auth/change-password': null;
  'post /auth/delete-account': null;
  'post /profiles/{id}/remove-pin': null;
  'post /profiles/{id}/forgot-pin': null;
  'post /profiles/{id}/reset-pin': null;
  'get /reference/countries': Country[];
  'get /reference/currencies': Currency[];
  'get /accounts': Account[];
  'post /accounts': Account;
  'get /accounts/{id}': Account;
  'patch /accounts/{id}': Account;
  'delete /accounts/{id}': null;
  'post /accounts/{id}/default': Account;
  'post /accounts/{id}/archive': Account;
  'post /accounts/{id}/unarchive': Account;
  'post /accounts/transfer': {
    feeTransaction: Transaction | null;
    fromAccount: { id: string; name: string; newBalance: number };
    toAccount: { id: string; name: string; newBalance: number };
  };
  'post /accounts/{id}/reconcile': {
    reconciledBalance: number;
    previousBalance?: number;
    adjustmentAmount?: number;
  };
  'get /accounts/{id}/statement': Transaction[];
  'get /transactions': Transaction[];
  'post /transactions': Transaction;
  'get /transactions/{id}': Transaction;
  'patch /transactions/{id}/metadata': Transaction;
  'post /transactions/{id}/reverse': unknown;
  'get /transactions/summary': TransactionSummary;
  'post /feedback': null;
  'get /reports/summary': ReportSummary;
  'get /categories': Category[];
  'post /categories': Category;
  'patch /categories/{slug}': Category;
  'delete /categories/{slug}': null;
  'post /categories/{slug}/archive': Category;
  'post /categories/{slug}/unarchive': Category;
  'post /categories/{slug}/hide': Category;
  'post /categories/{slug}/unhide': Category;
  'post /categories/{slug}/share': LabelShare[];
  'get /categories/{slug}/shares': LabelShare[];
  'get /tags': Tag[];
  'post /tags': Tag;
  'patch /tags/{slug}': Tag;
  'delete /tags/{slug}': null;
  'post /tags/{slug}/archive': Tag;
  'post /tags/{slug}/unarchive': Tag;
  'post /tags/{slug}/hide': Tag;
  'post /tags/{slug}/unhide': Tag;
  'post /tags/{slug}/share': LabelShare[];
  'get /tags/{slug}/shares': LabelShare[];
  'get /dashboard': Dashboard;
  'get /funds': Fund[];
  'get /templates': Template[];
  'post /templates': Template;
  'get /templates/{id}': Template;
  'patch /templates/{id}': Template;
  'delete /templates/{id}': Template;
  'post /templates/{id}/unarchive': Template;
  'post /templates/{id}/execute': Transaction;
  'get /collections': Collection[];
  'get /collections/focus': Collection | null;
  'post /collections': Collection;
  'get /collections/{id}': Collection;
  'patch /collections/{id}': Collection;
  'delete /collections/{id}': null;
  'post /collections/{id}/archive': Collection;
  'post /collections/{id}/unarchive': Collection;
  'post /collections/{id}/focus': Collection;
  'post /collections/{id}/unfocus': Collection;
  'post /collections/{id}/transactions': { count: number };
  'post /collections/{id}/transactions/remove': { count: number };
  'post /collections/{id}/image': Collection;
  'get /collections/{id}/summary': CollectionSummary;
  'get /places': Place[];
  'post /places': Place;
  'get /places/{id}': Place;
  'patch /places/{id}': Place;
  'delete /places/{id}': null;
  'post /places/{id}/archive': Place;
  'post /places/{id}/unarchive': Place;
  'get /places/{id}/summary': PlaceSummary;
  'get /shared-funds': SharedFund[];
  'post /shared-funds': SharedFund;
  'get /shared-funds/{id}': SharedFund;
  'patch /shared-funds/{id}': SharedFund;
  'delete /shared-funds/{id}': null;
  'post /shared-funds/{id}/archive': SharedFund;
  'post /shared-funds/{id}/unarchive': SharedFund;
  'post /shared-funds/{id}/contributions': SharedEntry;
  'post /shared-funds/{id}/withdrawals': unknown;
  'post /shared-funds/{id}/refunds': SharedEntry;
  'patch /shared-funds/{id}/contributions/{cid}': SharedEntry;
  'post /funds': Fund;
  'get /funds/{id}': Fund;
  'patch /funds/{id}': Fund;
  'delete /funds/{id}': null;
  'post /funds/{id}/default': Fund;
  'post /funds/{id}/archive': Fund;
  'post /funds/{id}/unarchive': Fund;
  'get /funds/{id}/breakdown': FundBreakdown;
  'post /funds/{id}/deposit': Transaction;
  'post /funds/{id}/withdraw': Transaction;
  'post /funds/{id}/allocate': unknown;
  'post /funds/{id}/release': unknown;
  'post /funds/{id}/transfer': unknown;
  'post /funds/transfer': unknown;
  'get /people': Person[];
  'post /people': Person;
  'get /people/{id}': Person;
  'patch /people/{id}': Person;
  'delete /people/{id}': null;
  'post /people/{id}/archive': Person;
  'post /people/{id}/unarchive': Person;
  'post /people/{id}/image': Person;
  'get /people/{id}/debt-summary': DebtSummary;
  'get /people/{id}/transactions': Transaction[];
  'post /people/{id}/lend': Transaction;
  'post /people/{id}/borrow': Transaction;
  'post /people/{id}/repay': Transaction;
  'post /people/{id}/gift': Transaction;
  'post /people/{id}/write-off': Transaction;
}

/** database/entities/person.entity.ts. The API adds `netBalance` (positive: they owe you) and `transactionCount` on reads. */
export type Person = {
  id: string;
  name: string;
  image: string | null;
  /** Path of the avatar drawn for someone without a photo, under API_URL. */
  avatar?: string | null;
  relationship: string | null;
  phone: string | null;
  notes: string | null;
  archivedAt: string | null;
  netBalance?: number;
  transactionCount?: number;
};

/** modules/ledger: getPersonDebtSummary(). */
export type DebtSummary = {
  totalLent: number;
  totalBorrowed: number;
  totalRepaid: number;
  totalWrittenOff: number;
  netBalance: number;
};

/** api/src/modules/auth/auth-response.util.ts. `tokens` is missing when `requiresOtp` (a code was emailed). */
export type AuthResponse = {
  user: {
    id: string;
    email: string;
    providers: string[];
    emailVerified: boolean;
    profileCompleted: boolean;
  };
  tokens?: { accessToken: string; refreshToken: string };
  hasProfiles: boolean;
  defaultProfileId?: string;
  requiresOtp?: boolean;
};

/** database/entities/profile.entity.ts (pin fields are never sent). */
export type Profile = {
  id: string;
  name: string;
  avatarUrl: string | null;
  country: string;
  currency: string;
  isDefault: boolean;
  isLockEnabled: boolean;
  isBiometricEnabled: boolean;
  /** Only on the list (GET /profiles): what the profile holds, to say what a delete erases. */
  accountCount?: number;
  entryCount?: number;
};

/** modules/reference: countries.data.ts */
export type Country = {
  code: string;
  name: string;
  defaultCurrency: string;
  allowedCurrencies: string[];
  callingCode: string;
  flagEmoji: string;
};

/** modules/reference: currencies.data.ts */
export type Currency = { code: string; name: string; symbol: string; decimals: number };

export type AccountType =
  | 'wallet'
  | 'momo'
  | 'bank'
  | 'cash'
  | 'savings'
  | 'credit_card'
  | 'investment';

/** database/entities/account.entity.ts. The API adds `currentBalance` (ledger sum) on reads. */
export type Account = {
  id: string;
  name: string;
  type: AccountType;
  currency: string;
  accountNumber: string | null;
  institutionName: string | null;
  isDefault: boolean;
  icon: string | null;
  color: string | null;
  notes: string | null;
  archivedAt: string | null;
  createdAt?: string;
  currentBalance?: number;
  /** Part of currentBalance set aside in funds. */
  allocatedBalance?: number;
};

/**
 * database/entities/category.entity.ts. Defaults have no profileId. Lists add `transactionCount`,
 * `lastUsedAt` and `hidden` (a default this profile chose not to see).
 */
export type Category = {
  slug: string;
  profileId: string | null;
  name: string;
  purpose: 'expense' | 'income' | 'both';
  icon: string | null;
  color: string | null;
  archivedAt: string | null;
  transactionCount?: number;
  lastUsedAt?: string | null;
  hidden?: boolean;
};

/** database/entities/tag.entity.ts, with the same list extras as categories. */
export type Tag = {
  slug: string;
  profileId: string | null;
  name: string;
  color: string | null;
  archivedAt: string | null;
  transactionCount?: number;
  hidden?: boolean;
};

/** category-share / tag-share entity: one copy made into another profile. */
export type LabelShare = {
  id: string;
  targetProfileId: string;
  targetProfile?: Pick<Profile, 'id' | 'name'>;
  createdAt: string;
};

export type FundType =
  | 'personal'
  | 'restricted'
  | 'project'
  | 'travel'
  | 'business'
  | 'custom'
  | 'shared';

/**
 * database/entities/fund.entity.ts. Reads add `currentBalance`; the list adds `accountCount`
 * (accounts holding part of the fund). `goalAmount` is a decimal string.
 */
export type Fund = {
  id: string;
  name: string;
  type: FundType;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
  notes: string | null;
  goalAmount: string | null;
  goalDate: string | null;
  archivedAt: string | null;
  currentBalance?: number;
  accountCount?: number;
};

/** modules/shared-funds: one contribution, withdrawal or refund. */
export type SharedEntry = {
  id: string;
  type: 'contribution' | 'withdrawal' | 'refund';
  amount: string;
  currency: string;
  note: string | null;
  purpose: string | null;
  handoff: boolean;
  personId: string | null;
  person: Pick<Person, 'id' | 'name' | 'image' | 'avatar'> | null;
  contributorProfileId: string | null;
  contributorProfile: { id: string; name: string; avatarUrl: string | null } | null;
  tempContributorName: string | null;
  /** Path of the avatar drawn for that typed name, under API_URL. */
  tempContributorAvatar?: string | null;
  accountId: string | null;
  account: Pick<Account, 'id' | 'name' | 'type' | 'icon' | 'color'> | null;
  createdAt: string;
} & Pick<Transaction, 'category' | 'tags' | 'place' | 'collection'>;

/** modules/shared-funds: findOne() / findAll(), with balances computed from its entries. */
export type SharedFund = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  targetAmount: string | null;
  isRefundable: boolean;
  allowWithdrawals: boolean;
  status: 'draft' | 'open' | 'closed' | 'cancelled';
  archivedAt: string | null;
  defaultAccountId: string | null;
  contributions: SharedEntry[];
  currentBalance: number;
  totalCollected: number;
  totalWithdrawn: number;
  totalRefunded: number;
  contributorCount: number;
};

export type PlaceType = 'home' | 'work' | 'travel' | 'custom';

/** database/entities/place.entity.ts; the list adds how often and when it was last used. */
export type Place = {
  id: string;
  name: string;
  type: PlaceType | null;
  description: string | null;
  image: string | null;
  color: string | null;
  archivedAt: string | null;
  transactionCount?: number;
  lastUsedAt?: string | null;
};

/** modules/ledger: summarize(), for a period when given. Breakdowns are largest first. */
type Summary = {
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  transactionCount: number;
  byCategory: { categorySlug: string | null; amount: number }[];
  byAccount: { accountId: string | null; amount: number }[];
  byPlace: { placeId: string | null; amount: number }[];
  incomeByAccount: { accountId: string | null; amount: number }[];
};
export type PlaceSummary = Summary & { placeId: string };
export type CollectionSummary = Summary & { collectionId: string };

export type CollectionStatus = 'active' | 'closed' | 'cancelled';
/** database/entities/collection.entity.ts; the list adds its count and spending. */
export type Collection = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  color: string | null;
  cover: string | null;
  status: CollectionStatus;
  isFocus: boolean;
  focusUntil: string | null;
  startDate: string | null;
  endDate: string | null;
  archivedAt: string | null;
  transactionCount?: number;
  spent?: number;
};

/** modules/funds: getPhysicalAccountBreakdown(): where a fund's money is. */
export type FundBreakdown = {
  fundId: string;
  totalAllocated: number;
  accountBreakdown: { accountId: string; accountName: string; allocatedAmount: number }[];
};

/** modules/transactions: summary() for the same filters as the list. */
/** GET /reports/summary: money in and out over a period, then where it went. */
export type ReportSummary = {
  count: number;
  cashFlow: {
    totalIncome: number;
    totalExpense: number;
    netSavings: number;
    /** Share of the income that was kept, in percent. */
    savingsRate: number;
  };
  categories: {
    slug: string;
    name: string;
    totalAmount: number;
    percentage: number;
    count: number;
  }[];
  uncategorized: { totalAmount: number; count: number };
  accounts: {
    accountId: string;
    name: string;
    income: number;
    expense: number;
    net: number;
    count: number;
    expenseCount: number;
  }[];
  places: { placeId: string; name: string; totalSpent: number; count: number }[];
  tags: { slug: string; amount: number; count: number }[];
  biggestExpense: {
    id: string;
    description: string | null;
    category: string | null;
    amount: number;
  } | null;
  busiestDay: { date: string; count: number } | null;
};

export type TransactionSummary = { count: number; income: number; expense: number };

/** `meta` of a paginated list (the list itself is `data`). */
export type PageMeta = { totalItems: number; totalPages: number; currentPage: number };

export type TransactionType =
  | 'expense'
  | 'income'
  | 'transfer'
  | 'debt'
  | 'gift'
  | 'contribution'
  | 'adjustment'
  | 'write_off';

/** database/entities/transaction.entity.ts, with the relations the dashboard loads. */
export type Transaction = {
  id: string;
  type: TransactionType;
  amount: string;
  currency: string;
  date: string;
  description: string | null;
  accountId: string | null;
  account: Pick<Account, 'id' | 'name' | 'type'> | null;
  category: Pick<Category, 'slug' | 'name' | 'icon' | 'color'> | null;
  tags?: Pick<Tag, 'slug' | 'name' | 'color'>[];
  fundId?: string | null;
  fund?: Pick<Fund, 'id' | 'name'> | null;
  place?: Pick<Place, 'id' | 'name' | 'type' | 'color' | 'image' | 'archivedAt'> | null;
  collectionId?: string | null;
  collection?: Pick<
    Collection,
    'id' | 'name' | 'cover' | 'color' | 'image' | 'status' | 'archivedAt' | 'startDate' | 'endDate'
  > | null;
  people?: Pick<Person, 'id' | 'name' | 'image' | 'avatar'>[];
  isReversed?: boolean;
  linkedTransactionId?: string | null;
  reversesTransactionId?: string | null;
  createdAt?: string;
};

export type TemplateKind = 'expense' | 'income' | 'gift' | 'transfer';
export type CollectionPolicy = 'focus' | 'specific' | 'none';
/** database/entities/template.entity.ts with its relations; reads add useCount and lastUsedAt. */
export type Template = {
  id: string;
  name: string;
  type: TemplateKind;
  amount: string | null;
  currency: string | null;
  description: string | null;
  accountId: string | null;
  account: Account | null;
  toAccountId: string | null;
  toAccount: Account | null;
  personId: string | null;
  person: Person | null;
  received: boolean;
  fundId: string | null;
  fund: Fund | null;
  categorySlug: string | null;
  category: Category | null;
  tagSlugs: string[] | null;
  placeId: string | null;
  place: Place | null;
  collectionId: string | null;
  collection: Collection | null;
  collectionPolicy: CollectionPolicy;
  favorite: boolean;
  archivedAt: string | null;
  createdAt: string;
  useCount?: number;
  lastUsedAt?: string | null;
};

/** modules/dashboard: dashboard.service.ts getSummary(). */
export type Dashboard = {
  cashAvailable: number;
  netWorth: number;
  monthlySummary: { income: number; expense: number; net: number };
  accounts: (Account & { currentBalance: number })[];
  recentTransactions: Transaction[];
};

type Method = 'get' | 'post' | 'patch' | 'put' | 'delete';

/** Paths as the app writes them: without /api/v1, which API_URL already ends with. */
export type ApiPath = keyof paths extends infer K
  ? K extends `/api/v1${infer R}`
    ? R
    : never
  : never;

/** Paths that accept the given method. */
export type PathFor<M extends Method> = {
  [P in ApiPath]: [paths[`/api/v1${P}`][M]] extends [undefined] ? never : P;
}[ApiPath];

type Op<M extends Method, P extends ApiPath> = NonNullable<paths[`/api/v1${P}`][M]>;
type PathParams<O> = O extends { parameters: { path: infer T } } ? T : never;
type QueryOf<O> = O extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;
type BodyOf<O> = O extends { requestBody?: { content: { 'application/json': infer B } } }
  ? B
  : never;
type ResponseOf<M extends Method, P extends ApiPath> = `${M} ${P}` extends keyof ApiResponses
  ? ApiResponses[`${M} ${P}`]
  : unknown;

export type CallOptions<O> = {
  query?: QueryOf<O>;
  /** JSON body from the DTO, or FormData for photo and avatar uploads. */
  body?: BodyOf<O> | FormData;
  auth?: boolean;
  signal?: AbortSignal;
  headers?: Record<string, string>;
} & ([PathParams<O>] extends [never] ? { params?: undefined } : { params: PathParams<O> });

/** Options are required only when the path has {placeholders}. */
type Args<O> = [PathParams<O>] extends [never]
  ? [options?: CallOptions<O>]
  : [options: CallOptions<O>];

/** '/accounts/{id}' + { id: 'a b' } -> '/accounts/a%20b' */
export function fillPath(path: string, params?: Record<string, unknown>): string {
  return path.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (params?.[key] == null) throw new Error(`Missing path parameter "${key}" for ${path}`);
    return encodeURIComponent(String(params[key]));
  });
}

function caller<M extends Method>(method: M) {
  return <P extends PathFor<M>>(
    path: P,
    ...[options]: Args<Op<M, P>>
  ): Promise<ApiResult<ResponseOf<M, P>>> => {
    const { params, query, body, auth, signal, headers } = (options ??
      {}) as CallOptions<unknown> & {
      params?: Record<string, unknown>;
      query?: Record<string, string | number | boolean | null | undefined | (string | number)[]>;
    };
    const verb = method.toUpperCase() as Uppercase<M>;
    return request(fillPath(path, params), { method: verb, query, body, auth, signal, headers });
  };
}

/**
 * Typed API: paths, path params, query and body come from the generated OpenAPI types
 * (`pnpm api:types`), the response type from ApiResponses.
 *   const { data } = await api.get('/accounts/{id}', { params: { id } });
 */
export const api = {
  get: caller('get'),
  /** The saved answer of a `get`, at once and without a request: what a screen opens on. */
  peek: <P extends PathFor<'get'>>(
    path: P,
    ...[options]: Args<Op<'get', P>>
  ): ResponseOf<'get', P> | undefined => {
    const { params, query } = (options ?? {}) as {
      params?: Record<string, unknown>;
      query?: Parameters<typeof peek>[1];
    };
    return peek(fillPath(path, params), query);
  },
  post: caller('post'),
  patch: caller('patch'),
  put: caller('put'),
  delete: caller('delete'),
};
