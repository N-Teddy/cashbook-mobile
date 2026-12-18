# Handoff: build the remaining modules (branch `next-modules`)

This brief is for a Claude Code session working from GitHub, without the owner's
machine: no phone, no local database, no running API. Read it fully before
writing code, together with [architecture.md](architecture.md).

## The job

The owner's instruction, verbatim:

> don't stop working until you all the screens and go one module at a time,
> when you are done, go back and make sure all the screens you designed match
> the ones from the cashbook design, you can add some improuvement to the
> design if needed

So:

1. Build every remaining module of the mobile app, **one module at a time**,
   each connected to the API.
2. When all are built, do a **design review pass over every screen in the
   app** (the old ones too) against `design/`, and fix what differs.
3. Small improvements to the design are allowed where they clearly help.
   Do not restyle: the design's look is the look.

Nothing can be tested on a phone here. The owner tests on the phone tomorrow,
so everything stays on the `next-modules` branch (never push to `staging`),
and every module adds its flows to `docs/untested.md` (see "Before each
commit").

## Where things are

| What | Where |
| --- | --- |
| Mobile app (this repo) | `N-Teddy/cashbook-mobile`, branch `next-modules` |
| Designs | `design/` in this repo: a copy of `N-Teddy/cashbook-design` |
| API (NestJS, TypeORM, Postgres) | `N-Teddy/cashbook-backend`, branch `next-modules` |

Clone the API next to this repo if you can reach it. You need its source to
know response shapes and business rules: `src/modules/<module>/controllers`,
`dto` and `services`, plus `src/common/constants/error-codes.ts`.
If you cannot reach it, say so in `docs/untested.md` and type responses
conservatively from `src/api/schema.d.ts` (requests are exact there; responses
are not described).

## How to read the designs

`design/index.html` is a gallery of phone screens drawn by plain JS and CSS.

- `design/<module>.js` starts with a `screens` map: id → title. That map is the
  checklist of screens and states for the module. The functions below it
  build each screen's markup, and `route()` holds the flow rules (what a
  button does, which guard sheet appears, validation messages).
- `design/<module>.css` has the exact sizes, radii, colours and spacing.
  `design/style.css` and `design/theme.css` hold the shared components and the
  light/night palettes; they are already ported to `src/theme` and
  `src/components/ui`.
- Sample data in the JS is only an example. Texts in the JS are the texts to
  use (English); write the French yourself.

**Match the design.** The owner corrected this once already: build the
components the CSS describes (card colours, row heights, sheet layout with
token + title + description, pill buttons...) instead of reusing a
nearly-right component from another module. `src/features/people/ui.tsx` and
`src/app/(app)/people/*` are the reference for the expected fidelity; compare
them with `design/people.js` / `design/people.css` to see the level.

## Modules, in this order

| # | Module | Design files | API module | Mobile entry points to replace |
| --- | --- | --- | --- | --- |
| 1 | Transactions and Ledger | `transactions.js/.css`, quick add in `home.js` | `transactions`, `ledger` | `(tabs)/ledger.tsx` (placeholder), `features/home/quick-add.tsx` (opens `/soon`), Home "See all", income / expense shortcuts on `accounts/[id].tsx`, `accounts/entry.tsx` (entry detail) |
| 2 | Categories and Tags | `organize.js/.css` | `categories-tags` | Tools grid (`MODULES.categories`, `MODULES.tags`), pickers in the transaction form |
| 3 | Funds | `funds.js/.css`, `images/funds` | `funds` | Tools grid, "Funds" segment on `(tabs)/accounts.tsx`, Home quick access |
| 4 | People: fund source | `people.js` (`pFunds`, `pFundIn`, `pFundLow`, `pFundReview`, `pFundHistory`) | `people` | `people/record.tsx` (lend / borrow from or into a fund), category and tag fields on people entries |
| 5 | Shared funds | `shared-funds.js/.css` | `shared-funds` | "Shared funds" segment, Tools grid |
| 6 | Places | `places.js/.css` | `places` | Tools grid |
| 7 | Collections | `collections.js/.css` | `collections` | Tools grid, Home quick access |
| 8 | Templates | `templates.js/.css` | `templates` | Tools grid, Home quick access |
| 9 | Reports and review | `review.js` and whatever `home.js` links to | `reports` | Tools grid |
| 10 | Design review pass | all of `design/` | – | every screen: onboarding, auth, profiles, home, menu, accounts, people, and 1–9 |

Find every remaining placeholder with `grep -rn "soon" src`. When the last
module is done nothing should open `/soon` any more, unless the design itself
has no screen for it (list those in `docs/untested.md`).

If a design needs something the API does not offer, add it to the API (same
branch name, tests included, see "API work") rather than faking it in the app.
This already happened twice: transfer fees and per-account fund allocation,
and `netBalance` / `transactionCount` / `phone` on people.

## What exists, reuse it

Read the file before using it; do not write a second version of these.

- **API calls**: `api.get/post/patch/delete` from `@/api`. Paths, params and
  bodies are typed from `src/api/schema.d.ts`. Add the response type of each
  endpoint you use to `ApiResponses` in `src/api/index.ts`, written from the
  API controller. Paginated endpoints return the list in `data` and paging in
  `meta` (`PageMeta`); extra top-level fields are dropped by the client.
- **Submitting**: `useSubmit()` from `@/feedback` (busy flag, toast, field
  errors; `inline: [codes]` for errors the screen shows itself, `quiet` when
  the next screen already says what happened). `report(e)` for load failures.
  Success toasts come from the API message; do not write your own.
- **Layout**: `Desk` (`features/home/desk.tsx`: back button, title, scroll,
  footer) for pushed screens; `Screen` for full-page results; tab screens
  follow `(tabs)/people.tsx`.
- **Base components** (`@/components/ui`): `AppText`, `Button` (primary,
  danger, secondary, outline, link), `TextField`, `SelectField`,
  `SearchField`, `BottomSheet`, `PickerSheet`, `Notice`, `EmptyState`,
  `ListRow`, `Toggle`, `AmountInput`, `Badge`.
- **Home kit** (`features/home/ui.tsx`): `Token` (tinted icon square),
  `RoundButton`, `SectionLine`, `Panel`, `Shortcut`, `TransactionDays`,
  and `txLook()` / `groupByDay()` in `features/home/index.ts`.
- **Accounts kit** (`features/accounts`): `useAccounts`, `useAccount`,
  `lookOf`, `useStepBack` (Android back steps review → form), `recentDays`,
  `periodRange`; UI: `MoneyCard`, `InfoLine`, `SheetOption`, `ConfirmSheet`,
  `Fab`, `Chips`, `AllocationBar`.
- **People kit** (`features/people`): `PersonAvatar`, `Identity`,
  `PersonOption` (sheet row with token, description, chevron),
  `PersonConfirm` (confirm tray with a big token), `Line`, `AmountCard`
  (big grouped amount), `Toggle2`, `Stats`, `Summary`. If another module
  needs one of these, move it to a shared place instead of copying it.
- **Formatting** (`@/lib/format`, `@/lib/money`): `formatMoney`,
  `formatDate`, `toAmount`, `toIsoDate`, `sanitizeAmount`. Never format money
  or dates by hand. Hidden balances: `useHomePrefs().hidden`.
- **Device** (`@/lib/device`): `pickContact`, `pickPhoto`, `photoForm`.
- **Icons**: `src/components/icon-paths.ts`. Add missing ones from the
  `paths` object of the design JS (same 24px path strings).
- **Illustrations**: `src/art`. Fund artwork images are in
  `design/images/funds`.

## Rules of the codebase

- **i18n**: every visible string goes through `t()`. `src/i18n/en.ts` and
  `fr.ts` must have identical keys. One block per module (`people: {…}`).
  Parameters are `{{name}}`.
  Decisions already made: French and English only, the API is told the
  language through `Accept-Language` only, the `silent` flag of responses is
  kept, and there is no severity / notificationStyle.
- **Money and signs** (what the API stores):
  - `income`, `contribution`: positive, money into the account.
  - `expense`: positive, money out.
  - `transfer`: outgoing leg is type `transfer`, incoming leg is `income`,
    linked through `linkedTransactionId`; reversing one reverses both.
  - `adjustment`: carries its own sign (reconcile, reversal, repayment:
    + received, − paid).
  - `debt`: + lent (money out), − borrowed (money in).
  - `gift`: + given (money out), − received (money in).
  - `write_off`: signed like the person's balance; moves no money.
  - A reversed row has `isReversed`; the reversal row has
    `reversesTransactionId`. Both are excluded from balances.
  - A person's `netBalance`: positive = they owe you.
- **Guards before asking**: check on screen what the API would refuse and
  show the design's guard sheet instead of an error toast (see
  `tryRemove` in `people/[id].tsx` and `accounts/[id].tsx`). Still handle the
  API error code as a fallback.
- **Lists reload on focus** (`useFocusEffect`), as in `useAccounts`.
- **Routes** are files under `src/app/(app)/<module>/`. Multi-step flows keep
  their steps in one screen with local state (`people/record.tsx`,
  `accounts/transfer.tsx`), not one route per step.
- Comments: one line, only for the why. Light and night themes both come from
  `useTheme().colors`; fixed hex values only where the design fixes them for
  both themes (cards with their own background).
- No new dependencies unless a design truly cannot be built without one.
- Smallest complete change: no options, wrappers or abstractions nobody uses.

## Before each commit

Run in this repo, all three must be clean:

```sh
pnpm install            # once
pnpm -s exec biome check --write src
pnpm -s typecheck
pnpm -s test
```

- Typed routes: `.expo/types` is generated by the dev server and is not in
  git. If `router.push` paths are not checked here, that is expected; keep
  the paths exact, the owner's machine checks them.
- `src/api/schema.d.ts` is generated from the running API
  (`pnpm api:types`, needs the API on `localhost:4000`). If you change the
  API and can run it (Postgres + `.env`), regenerate. If you cannot, edit the
  affected paths in `schema.d.ts` by hand to match your DTO change exactly,
  and note it in `docs/untested.md` so it is regenerated tomorrow.
- New pure logic (balance maths, filters, sign reading, validation) gets a
  small Vitest file in `src/__tests__/`, like `people.test.ts`. Mock
  `expo-router`, `@/api`, `@/feedback` as that file does.
- Add to `docs/untested.md`, under a heading per module: the flows to try on
  the phone (one line each, in the order a person would do them), anything
  you were unsure about, any design element you left out and why, and any
  `schema.d.ts` hand edits.
- Commit per module with a detailed message (what each screen does, design
  ids covered, shared changes), then push `next-modules`. Do not squash
  modules together. Do not open a pull request and do not merge.

## API work

Only when a design needs it.

```sh
pnpm install
pnpm -s build                      # tsc + swc, must report 0 issues
pnpm -s exec biome check --write src
pnpm -s test <name>                # Jest
```

- Ledger integration tests need Postgres:
  `TEST_DATABASE_URL=postgres://user:pass@host:port/cashbook_test pnpm -s test ledger`.
  If there is no database, run the unit tests you can and say which were not
  run in the commit message.
- Schema changes rely on TypeORM `synchronize` (no migration files): add
  columns as nullable or with a default.
- Computed fields are set in the service on reads and declared on the entity
  without `@Column` (see `allocatedBalance` on accounts, `netBalance` on
  people).
- Errors use `ErrorCode` + `BadRequestAppException` / `NotFoundAppException`;
  messages live in `src/common/i18n/locales/en.ts` and `fr.ts`.
- Commit and push to `next-modules` on the API repo, one commit per change,
  before the mobile commit that depends on it.

## The last step: design review pass

After module 9, go through `design/*.js` screen id by screen id and open the
matching mobile screen's code next to the design's markup and CSS. For each:
layout order, component shapes, sizes, colours, texts, empty / error / guard
states. Fix differences. This includes the screens built before this branch:
`screens.js` (onboarding, auth, profile setup, PIN), `home.js` (home, menu,
tools, customise, quick add), `accounts.js`, `people.js`.

Write the result as a table in `docs/untested.md`: screen id, mobile file,
"matches" or what was changed, and any deliberate improvement with its reason.
Commit that pass on its own.

## Do not

- Push to `staging` or `main`, force-push, or rewrite history.
- Touch `android/`, `eas.json`, signing, CI, or anything holding secrets.
- Add real personal data, credentials or tokens to the repo.
- Stop after one module to ask what is next: the order above is the plan.
  If something blocks a module (API unreachable, design ambiguous), write the
  blocker in `docs/untested.md`, make the most reasonable choice, and go on.
