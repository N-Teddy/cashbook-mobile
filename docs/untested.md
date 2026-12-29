# Built on `next-modules`: what was tested and what is left to try

## Progress

| # | Step | State |
| --- | --- | --- |
| 1 | Transactions and Ledger | done, tested on the phone 19 Dec |
| 2 | Categories and Tags | done, tested on the phone 19 Dec |
| 3 | Funds | done, new design tested on the phone 21 Dec |
| 4 | People: fund source | done, tested on the phone 19 Dec |
| 5 | Shared funds | done, new design tested on the phone 21 Dec |
| 6 | Places | done, new design tested on the phone 21 Dec |
| 7 | Collections | done, new design tested on the phone 21 Dec |
| 8 | Templates | done, new design tested on the phone 21 Dec |
| 9 | Reports and review | done, tested on the phone 21 Dec |
| 10 | Help, tour and feedback | done, tested on the phone 21 Dec |
| 11 | Design review pass | fixes applied 23 Dec, tried on the phone 23 and 28 Dec (Meizu Note 21), see section 11 for what is left |
| 12 | Refactor and structure | todo |
| 13 | Release blockers | fixed and tried 28 Dec, see section 13 for what is left |
| 14 | Design fixes before launch | seven fixes, tried on the phone 28 Dec in dark and light, small phone approximated, see section 14 |
| 15 | Settings, lend and borrow from the + button, loading states | built 28 Dec, checked with lint, types and tests only: nothing tried on the phone yet, see section 15 |

## 1. Transactions and Ledger

New design, 21 Dec. Ledger tab tried on the phone: month arrows and sheet, totals, an empty month,
the filter page and its pills, search by account name. Not tried: "Load more", the ledger of a new
profile ("Your ledger starts here"), dark mode and French on the phone.

Transaction screens tried on the phone: an expense with category, tag and note from form to details,
the "has only" message, the account sheet, the tag sheet, edit details, a transfer with a tag. Not
tried: income, saving an edit, starting from a place or a collection ("Back to place"), reversing.

- Transfers take tags, a place and a collection now (the API keeps them on the outgoing entry, so a
  transfer counts once). Focus Mode does not add its collection to them, as in the design.
- The category of a transfer fee (design aFee) is not there: the API records the fee without one.
- The totals follow the API: gifts, loans, transfers and reversed entries are not money in or out.
- The sheet offers the last five months and "All time"; the arrows go back further.
- Search looks through every month, whatever the period and filter of the ledger. The API now also
  matches the account's name.
- Entries saved without a note are named by the API in English; the app says them in its language.

Screens: `(tabs)/ledger.tsx` (design txHistory), `transactions/record.tsx` (txIncome, txExpense,
Choose account, txReview, txSaved), `transactions/[id].tsx` (txDetails, txEdit; replaces
`accounts/entry.tsx`).

Tested on the phone on 19 Dec: flows 1, 2 (error only), 3 (transfer and lend), 4, 5 (list and
count), 6, 7 and 8 (expense). Not tried yet: Load more past 20 entries with pull to refresh,
reversing an income and a transfer from this screen, flow 9, and French.

Flows:

1. + button → Income: amount, account, date, note → Review income → Record income → saved screen
   → View details.
2. + button → Expense, with no note: the entry is named "Expense". Review with an empty amount
   shows "Enter an amount."
3. + button → Transfer opens the transfer screen; Lend / Borrow open the People tab; Fund deposit
   still says coming soon (Funds module).
4. Account → Income / Expense shortcuts: the form opens with that account chosen.
5. Ledger tab: all entries newest first, "N entries", pull to refresh, Load more after 20.
6. Home → See all opens the Ledger tab; tapping a recent transaction opens its details.
7. Details of an income or expense → Edit details: change the note, Save changes; the amount
   stays the same. Clearing the note removes it.
8. Details → Reverse on an income, an expense and a transfer: the entry shows "Reversed" and the
   balance goes back. Reversal entries, people entries and adjustments have no Reverse button.
9. With no account at all, the record screen offers "Add account".

Left for later modules (the design shows them on these screens):

- Place and collection fields on the form, the review and the details, and in the history filter:
  modules 6 and 7. (Category and tags came with module 2.)
- "Use template" and "Save as template" links: module 8.

Choices to confirm:

- History rows without a category use the entry's own icon (income, expense, transfer...) where
  the design shows one ledger icon for all uncategorized rows.
- The date is picked from the last days (same picker as transfers and people entries), not a
  calendar.
- Edit details is offered only on plain income and expenses, because the app names system entries
  (transfer fee, reversal, opening balance) from their description.
- Reverse is offered on income and expenses as well as transfers (the design only draws it for
  account statements).

## 2. Categories and Tags

Screens: `labels/index.tsx` (design categories / tags library, search, archived, hidden defaults,
options), `labels/category.tsx` (create, edit and "create during entry", icon and colour trays),
`labels/[slug].tsx` (details, period, history, menu and the confirmations), `labels/copy.tsx`
(copy to profiles, review, protected profile, copy complete, copy history),
`transactions/filter.tsx` (txFilters). Tags are created and renamed in a sheet
(`features/labels/editor.tsx`). The entry form, review, details and history rows show the
category and tags (`features/labels/fields.tsx`, `pickers.tsx`).

API changes (commit `45fd507` on the API's `next-modules`): category `purpose`
(expense / income / both), tag `color`, hide and unhide of defaults per profile, `transactionCount`
/ `lastUsedAt` / `hidden` on the lists, `tagSlugs`, `uncategorized` and `untagged` filters, and
`GET /transactions/summary`.

Tested on the phone on 19 Dec: flows 1 to 9, 11 (up to the PIN screen), 12 and 13. Not tried yet:
flow 10, entering the PIN and finishing a copy, copy history, the income picker, the custom hex
colour, an archived category kept on an entry, and French.

Flows:

1. + → Expense → Choose category: grid of categories for expenses, search, "Create “name”" opens
   Create category with the name filled in → Create and select returns to the form with the
   category chosen and the rest of the form kept.
2. Form → Add tags: choose tags, "Create “name”" from the search text makes the tag and selects
   it, Done · n. Chips on the form remove a tag when tapped.
3. Review and saved screens show the category mark, the Category line and the Tags line.
4. Details: the category and each tag open their own screen. Edit details changes the category,
   the tags and the note; "Remove category" clears it.
5. Ledger rows show the category mark, its name and up to two tags (+n).
6. Ledger → filter pill → Filter transactions: category, tags (all must match), "Uncategorized
   transactions", "Transactions without tags" → Show entries; the pill names the filter; Clear.
7. All tools → Categories: All / Income / Expense, My categories and Defaults with "n entries" or
   "Unused", search, + to create.
8. Category or tag → details: summary card for the period, period tray (three months and All
   time), Recent entries, View history.
9. Menu: edit, archive (confirm) → Archived list → restore (confirm) → delete (confirm). Deleting
   one that is in use offers "Archive instead". A default can only be hidden: Hide in this
   profile → Hidden defaults → Show in this profile.
10. Creating a label whose name exists: "Already exists" / "Already archived" / "Hidden in this
    profile" with View, "Restore and use" or "Show and use".
11. Menu → Copy to profiles: tick profiles → Continue → Review copies → Copy. A protected profile
    asks for its fingerprint or PIN first. Copy complete → View copy history.
12. All tools → Tags: Frequently used, My tags, Defaults; + opens the Create tag sheet (name,
    colour, More colours); an empty name says "Enter a name to continue."
13. Tag menu → Edit tag changes name and colour.

Left for later modules:

- "Used by a template" guard before archiving or deleting a category: module 8.
- Collection and place in the filter and on entries: modules 6 and 7.

Choices to confirm:

- Custom colour is a hex field under the twelve swatches, in the same tray. The design's
  spectrum picker is not built (it needs a colour-picker library).
- In the tag picker, a typed name that belongs to an archived or hidden tag offers "Restore
  “name”" / "Show “name”" directly, where the design opens a second sheet.
- Default categories keep the colours and icons the API seeded, which differ from the design's
  sample data. Default tags have no colour, so each gets a steady colour from the palette.
- The period tray offers the current month, the two before it and All time.
- The history filter is kept while the app runs and resets when it restarts.
- Home's recent transactions keep their own row style, without category marks or tags.
- Pages with a footer button now lift it above the keyboard (all `Desk` pages).

## 3. Funds

Screens: the funds half of My money (`features/funds/overview.tsx`: hero with allocated money,
bar, total and unallocated, account breakdown; My funds with type filter; tools; first-fund empty
state; coin FAB), `funds/form.tsx` (type, new and edit, appearance sheet, savings target),
`funds/[id].tsx` (fund page, options, Add money, Move money,
the confirmations and "choose a new default"), `funds/move.tsx` (allocate, record new money,
spend, move between funds, change account, release: form, review, done), `funds/target.tsx`,
`funds/statement.tsx` (search, account / period / entry type filter), `funds/info.tsx`,
`funds/search.tsx`, `funds/archived.tsx`. The + sheet's "Fund deposit" records into the default
fund. Home and Tools "Funds" open the funds half of My money.

API changes (on the API's `next-modules`): savings target (`goalAmount`, `goalDate`) on funds,
`POST /funds/:id/allocate` and `/release` (unallocated money in one account, as a linked pair),
`POST /funds/transfer` accepts the same fund on two accounts (change account), `tagSlugs` on
deposit and withdraw, a date on the automatic fund-to-fund transfer, `accountCount` on the list.

Tested on the phone on 19 Dec: create a fund (type, empty-name error, starting money → allocate),
allocate, spend with payee and category (over-balance error), automatic move to another fund,
change account, release one account, set a target (zero error, month-end date, progress on the
page and card), statement with the expenses filter, archive and delete guards (money still set
aside, keep the history → archive), archived list, restore, + → Fund deposit with a tag, create
with a custom look and start at zero, edit fund, delete an unused fund, archive the default fund →
choose a new default, Home → Funds. Not tried: French, hidden amounts, a currency mismatch on
change account, the "No other fund" sheet, "Move from another fund" from Add money and from
starting money, the statement search and account filter, Load more.

Fixed on the way (older bug): after opening a tab from a Home shortcut, Home and Ledger ignored
taps (the off-screen My money page kept catching them). Off-screen pager pages no longer take
touches (`features/home/pager-tabs.tsx`); Home switches tabs through the tab navigator.

Left for later or not built:


- "Release from all accounts": release works one account at a time.
- "Add a person" inside the payee picker: people are picked from the existing list.
- Fund entry details (design fRecord): entries open the general transaction details, which already
  reverse an entry with its linked half.

Choices to confirm:

- Shift and moves between accounts show two rows in the statement (out of one account, into the
  other), where the design shows one.
- Statement entry types are what the ledger can tell apart: Money in, Expenses, Moved out.
- The savings target date is picked from month ends (the next three years), like the period trays.
- Entry descriptions default to short translated text ("Set aside in Vacation") when no note is
  given.

New design, 21 Dec: every fund screen redrawn. New: the four-step create flow (type, details,
starting money, review), "Split between accounts" on Spend (`features/funds/split-page.tsx`, API
`splits` on withdraw), `funds/spending.tsx` (spent this month, last month or all time, by category
and account), changing the fund from the card at the top of a movement, the month calendar for
dates.

Tested on the phone on 21 Dec: create a fund with starting money, appearance sheet, allocate from
the second account, split an expense between two accounts (one account only, not adding up, over the
account's money, then recorded), fund page with breakdown and spending, spending page, options,
search, empty archive. Not tried: dark mode, French, recording a transfer / change account /
release, starting money from another fund, three or more accounts in a split, saving a target date.

## 4. People: fund source

Screens (design people.js pFunds, pFundIn, pFundLow, pFundReview, pFundHistory):

- Lend, borrow, repay and gift forms show "Money source · Optional" (money out) or
  "Allocate to · Optional" (money in) once the profile has funds. The sheet lists Unallocated and
  each fund with what it holds in the chosen account; funds that hold too little are locked.
- Choosing another account resets the source to Unallocated.
- Review and success screens show a "Fund" line; history rows read "account · fund".
- Review is refused with "This source has only X…" when the source holds less than the amount.

API (cashbook-backend):

- `fundId` (optional) on lend, borrow, repay and gift. Outgoing money is checked against the
  fund's share in the account (`ERR_FUND_INSUFFICIENT_BALANCE_IN_ACCOUNT`); incoming money is
  allocated to the fund. An overpayment gift carries the same fund.
- Fund balances now count loans and gifts (positive = out, negative = in); entries without a fund
  are unchanged. Ledger test added.

Tested on the phone: picker amounts (Unallocated 19,050, Rent 6,000), locked rows above the
amount, lend 3,000 from Rent (Rent 3,000 after), repayment allocated back to Rent (6,000 again),
history label, low-source error on review.

Not tried: borrow and gift with a fund, overpayment gift with a fund, a profile without funds
(field is hidden by code), French text on the phone.

Choices to confirm:

- With funds present, money out with no fund chosen must fit in the unallocated cash, as in the
  design. The API does not enforce this; only the app does.
- Write-offs move no money, so they have no fund.

## 5. Shared funds

New design, 21 Dec. Every entry now takes labels (collection, tags, place; a category too when money
is spent), the history filters by them, and entry details have Edit details
(`PATCH /shared-funds/:id/contributions/:cid`, labels only; hidden once a fund is closed or
archived). Tested on the phone: overview, fund page, information, contributors, contributor, a
contribution with a tag, history, entry details, new fund from start to end, the archive question,
withdrawal form with both kinds, refund up to its review. Not tried in the new design: saving a
label change, the label filter in the history, a closed or archived fund, search, French, dark mode.

Screens (design shared-funds.js): the Shared funds tab of My money (sfOverview, sfExpanded,
sfEmpty, sfTools, sfFilter), sfSearch and sfArchived (`/shared/search`, `?archived=1`), New shared
fund with appearance, collection rules, review and created (`/shared/form`), fund detail with
options, close, archive and restore (`/shared/[id]`), fund information (`/shared/info`),
contributors and refund list (`/shared/people`, `?mode=refund`), contributor (`/shared/contributor`),
contribution / withdrawal / refund with person and account pickers, "Use a new name", review and
done (`/shared/entry`), history with search and kind chips (`/shared/history`), entry details
(`/shared/item`).

API (cashbook-backend):

- Shared fund `icon` and `color`.
- Withdrawals keep the recipient (contact or typed name), a purpose and `handoff`.
- `POST /shared-funds/:id/refunds`: partial refund per contributor, capped by what they put in
  minus earlier refunds (`ERR_SHARED_FUND_REFUND_ABOVE_CONTRIBUTED`) and by the fund balance.
- Notes are stored as typed (the `[WITHDRAWAL]` / `[REFUND]` prefixes are gone).
- Postgres spec for partial refunds and withdrawals.

Also: `FundHero` takes any breakdown (accounts, funds or entry totals); `Shortcut` can be disabled;
new `refund` icon; Home and Tools "Shared funds" open the tab.

Tested on the phone: empty tab, create (appearance, target, rules, review, created), detail with
target progress, contribution from a contact and from a typed name, withdrawal to a beneficiary
with purpose (zero and over-balance errors), history, refund list, partial refund with the limit
error, contributor totals, close blocked by the remaining money, archive, archived list, restore,
overview hero with collected / spent and the fund card.

Not tried: status filter, search, the "spending" withdrawal without a recipient, "Continue without
a recipient", closing an empty fund, the fund breakdown expanded, French text on the phone.

Left for later or not built:

- Shared entries in the main ledger (design tx.remember): they stay in the fund's own book.
- Editing a shared fund (the design has no edit screen either), renaming or linking a typed name
  to a contact (API routes exist, no design screen).

Choices to confirm:

- Shared funds keep their own book: contributions, withdrawals and refunds do not change account
  balances; the account is where the money sits. The detail page says so in one line.
- Entries are dated when recorded (the design form has no date field).
- The empty state shows three letter avatars instead of the design's illustrated faces.


## 6. Places

Tried on the phone: empty list, add place (name, type, note, colour), edit, "Place added",
details with the all-time totals and recent entries, Add transaction → Expense with the place
already chosen, place line on review / receipt / details linking back to the place, summary with
period chips and spending by category, history, delete blocked while in use → archive, archived
list, restore, Recently used card, creating a place from the entry picker ("Save & use place"),
ledger filter by place, deleting an unused place.

New design, tried on the phone on 21 Dec: list, add place, "Place added", details, both menus (delete
locked while in use), summary, history with its filter sheet, the type sheet, deleting an unused place.

Not tried: adding or removing a photo (it opens the camera or the gallery), the search fields, the
archived list in its new look, a fund deposit or spend with a place, French and dark mode.

Choices to confirm:

- Summary periods are All time, This month and Last month (the design shows two fixed months),
  reusing the statement periods; each bar is the category's share of the total.
- Spent / Received use the same two-column card as the people totals.
- The API's place summary and list (count, last used) count every live transaction, so a transfer
  or fund move tagged with a place shows in the count but only expenses and income in the totals.


## 7. Collections

New design, tried on the phone on 21 Dec: list, filter sheet, search, cover step, new collection with
dates and cover sheets, the empty collection, options, add existing entries (select, review, one
already in another collection → Skip conflicts), breakdown, history with select → the move sheet and
remove, close, delete.

Tried on 19 Dec in the earlier design, same logic: a new expense picks the collection in focus, reopen,
the edit form loading the saved values.

Not tried: cover photo upload (it opens the gallery), finishing a move to another collection, "Move
and add all", cancel, archive / restore, the label filter in the history, French, dark mode.

Focus Mode, new design, tried on the phone on 21 Dec: the page with and without a focus, start with a
chosen date, the Home card and button, end focus, "Start Focus Mode" while creating a collection up to
its last sheet. Not tried: switching from one collection to another, and the sheet shown when a
collection in focus is past its end date (extend dates, close, keep).

Choices to confirm:

- "Add existing" filters the loaded pages of the ledger client-side; "Show more" brings older
  entries. The API has no "not in this collection" filter, so the total of a day cut by the page also
  counts entries already in the collection.
- "Largest expenses" left the breakdown: the new design has no such section.
- `GET /collections/focus` now also returns the count and spending, for the Home card.

## 8. Templates

Tried on the phone: empty state with ideas, the Transport idea (category filled in), amount sheet,
account picker with "Ask me each time", save → "Template saved", use → review → record → done,
"Already recorded?" when the same use repeats within two minutes, favorite (Favorites rail),
usage history, duplicate, archive → archived list → restore, a transfer template with "Enter
amount each time" (entry step → review with both balances after → recorded), the add sheet's
Templates tab and "Frequently used", "Save as template" from an entry's details.

New design, 21 Dec: list with favorites and tickets, menu, quick confirm sheet, record → done, edit
details, transfer with a missing amount, type step, ideas, form, details, history, filter sheet,
search, archive → archived list → restore, and the add sheet.

Not tried: gift templates (person picker, given/received), the "fix" step for archived details,
the low-balance step, "Update saved template too", the specific-collection policy, saving a new or
edited template in the new form, dark mode, French text on the phone.

Choices to confirm:

- A transfer counts as one use of its template: only the outgoing entry carries `templateId`.
- "Save as template" from a transfer leaves the destination as "Ask me each time".
- The low-balance warning compares with the account balance only, not the fund's.
- The record form has no "Use template" link; templates start from the add sheet or the list.

## 9. Reports and review

Screens: `reports/index.tsx` (design reports, rpDeficit, rpPeriod, rpHidden, rpEmpty),
`reports/breakdown.tsx` (rpCategories, rpAccounts, rpPlaces, rpTags), `reports/review.tsx` (rpReview).

Tried on the phone: a month spent over its income, the review, an empty month, all time by account.
Also in French and dark. Not tried: a month with money kept, "See all" (needs more than 4 categories
or 3 of the others), the comparison with the month before.

- Only income and expenses count, as in the ledger's totals: a gift, a loan or a transfer is not in
  a report.
- `GET /reports/summary` now also returns the biggest expense and the busiest day. Days are UTC days,
  like the period's bounds, so an entry made near midnight can fall on the day before.

## 10. Help, tour and feedback

Screens: `help/index.tsx` (design help), `help/group.tsx`, `help/topic.tsx` (hpTopic, hpCompare; `?over=1`
when opened from a "?"), `help/search.tsx` (hpSearch, hpTypo, hpNone), `help/contact.tsx`, `feedback.tsx`
(feedback, fbEmpty, fbOffline, fbSent). `features/help/dot.tsx` is the "?" and its sheet (hpSheet),
`features/help/guide.tsx` the tour of Home (tour1–4) and the first-visit tips (tipFunds, tipShared,
tipCollections, tipTemplates). Topics are in `features/help/index.ts`, their words in `help.topics`.

Tried on the phone: the four stops of the tour from Help, the four tips, "Learn more", the "?" of
unallocated money, shared funds and write-off, a group, topics and their button, a misspelt search,
contact, feedback refused when empty, then sent, "No topic found". Help, people, categories, ledger, funds, shared
funds, places, collections, focus, templates and reports were also seen in French and dark.

Not tried: the tour starting by itself after a new account, feedback without a connection,
opening the mail app or WhatsApp, screen readers on the tour.

To set before a release:

- App: `EXPO_PUBLIC_SUPPORT_EMAIL` and `EXPO_PUBLIC_SUPPORT_WHATSAPP`. A way that is empty is not
  shown; with neither, Contact support leads to the feedback form.
- API: `SUPPORT_EMAIL`, where `POST /feedback` sends its emails. Without it, production refuses the
  feedback instead of losing it.

Choices to confirm:

- "Lending" says a gift does not change a debt; the design says it counts in reports, but reports only
  count income and expenses.
- "Profiles" does not mention Settings. Settings is built since 23 Dec (section 11); the help topic
  still needs a line about it.
- An entry set aside in a fund still shows a minus in the account's list, although the balance does not
  change: the API stores it as two entries that cancel out.

## 11. Design review pass (23 Dec)

Fixes from the review of 23 Dec. Tried on the phone on 23 and 28 Dec (Meizu Note 21, new native dev
build, light and dark, English and French). The list below passed, except the points under "Still to
try".

The new native build is needed (`package.json` > `reanimated.staticFeatureFlags`) for the tab bar fix:
it no longer shows Home under another tab after a reversal or a Back from Reconcile. Passed.

Found on the phone and fixed during the test:

- Sign in / Sign up with the keyboard open: the "New here? Sign up" line took the room above the
  keyboard and cut the main button off. The line now hides while typing.
- Buttons kept the screen-reader description "busy" after loading ended (Android). They now always
  carry their label.
- Menu: the country name stayed in English after a language switch until the next start.
- French: the form title "Enregistrer une dépense" was cut beside "Utiliser un modèle". It is now
  "Nouvelle dépense" / "Nouveau revenu".
- Toasts covered the screen title and Back. They now sit just under the header.
- The amount of a lend, borrow or gift entry is focused when the form opens (repayments and
  write-offs open with the balance filled in, so they are not).
- French always shows the 24-hour clock ("20:41"), whatever the phone is set to.
- Collections (the list and one collection) opened without a connection showed a blank page. They
  now say "Couldn't load your CashBook" with "Try again", and load by themselves when it is back.

Tried:

- Sign in with a wrong password with the keyboard open: the button stays in view. Empty fields say
  "Enter your email address" / "Enter your password". Enter in the email field goes to the password.
- Code screens with the keyboard open: the error and "Resend code" stay in view.
- Turn the connection off: a "No connection" pill at the top, Ledger and Collection totals show "—"
  and not 0, the expense form says it could not load and offers "Try again". Turn it back on: the pill
  goes and Home, Ledger and the accounts load by themselves.
- Record an expense: the amount is focused, the form's button saves at once, the saved page offers
  "Done" and "Add another". Back with something typed asks "Discard this entry?" (also transfer and
  lend/borrow).
- Record on another day: the time shown is the time of saving, not 01:00 (expense, transfer, fund
  move, template, lend/borrow).
- An entry's details > "Correct amount, account or date": it reverses the entry and opens the form
  with the same amount, account, day, note, collection and place. Category and tags are chosen again.
- Home: the balance card and the timeline line keep their shape when the Income/Expenses row
  appears; "Today" ignores opening balances and reversals; times follow the phone's 12/24-hour clock
  in English and are always 24-hour in French.
- Toasts appear under the header and cover neither the title nor the buttons.
- Menu > Settings and "Manage profiles": rename the profile; set a PIN on a profile without one;
  change the PIN (the current one is asked first); 1111 and 1234 are refused, also in setup and PIN
  reset; fingerprint unlock on and off; change the password, which signs out everywhere.
- French: built-in categories and tags, and country names (the API must run this branch), are in
  French; the country list follows a language change without a restart.
- Category sheet: no "Remove category" when none is chosen; "All categories" when there is no
  "Recently used" group. Contact form: "Add photo" when there is none.
- "Lend money" / "Borrow money" from +: a toast says to choose or add the person.
- Reports with expenses and no income: "Spent this period" and "No income recorded".
- Date sheet in dark mode: the chosen day is clearly filled.
- Setup step 3: the opening balance groups its digits while typing.

Second round, 28 Dec (the open points of the first round, plus sign-in routing). Tried on the phone
in dark mode:

- "No connection" has a row of its own: every screen starts below it while the API is out of reach,
  so it no longer lies on the titles.
- PIN reset with a wrong code: back on the code screen the boxes are empty and the error is under
  them, with no toast.
- Sign in with one profile: straight to its PIN screen when it has a PIN, straight to Home when it
  has none. With two profiles the picker still shows.
- Sign in remembers the last email (not after the account was deleted).
- Settings > Remove PIN (asks for the PIN first) and Settings > Delete account (asks for the
  password; a wrong one is refused). Both need the API of this branch.
- Reading without a connection: Home and Ledger show the last saved answers, the pill says
  "No connection · saved data", and it still works after closing and reopening the app. A screen
  never opened online has nothing saved and shows its error as before. Saving still needs a
  connection. A profile with a PIN now unlocks without a connection (section 13).
- Dark mode: Home account cards, shortcut circles and ticket stubs use deep tints; the pictures keep
  a pale disc.
- Light mode after the colour changes (Appearance > Light): menu, Settings and its forms, Home,
  Accounts and Funds tickets, Ledger, People, the expense and new account forms, profile picker,
  unlock screen with a wrong PIN, Welcome, Sign in with a wrong password, and the "No connection"
  row with its toast. One thing changed: an off switch was too pale on cream, it now uses the field
  border grey.

Still to try:

- Fingerprint unlock on and off: no fingerprint is enrolled on the test phone.
- Light mode: the one-time code screen, Reports, Collections and the date sheet were not opened.
- French: currency names ("Franc CFA d'Afrique centrale") were checked on the API answer, not on a
  screen.
- A collection's totals without a connection: they now come from the saved answer when there is one.
- Remove PIN while fingerprint unlock is on.

Not done:

- Google sign-in: postponed in `decisions.md`.

## 13. Release blockers (28 Dec)

Six things stood between the app and a release. All six are fixed; this is what was tried and what
is left. Phone: Meizu Note 21, API on the computer.

Tried:

- **Database migrations (API).** The first migration was generated on an empty database and creates
  all 22 tables. On the development database, which `synchronize` built, it does nothing, and the
  check "entities and database agree" passes on both. The API starts and runs pending migrations.
- **Request limits (API).** Twelve wrong sign-ins for one email: ten "wrong password", then "too
  many requests" in French. Another email was not affected.
- **Crash reports.** A screen made to fail on purpose, on the production JavaScript bundle: the app
  shows "Something went wrong" with "Try again", the API logs the error with its stack, and the mail
  "Cashbook problem: app error ..." reaches the support mailbox (read in a local mail catcher).
- **PIN without a connection.** After one unlock online: cold start without a connection shows the
  unlock screen; a wrong PIN says "Incorrect PIN"; the right one opens Home on saved data. When the
  connection returns, the next screen loads live data without asking for the PIN again. After five
  wrong PINs without a connection even the right one is refused ("Too many wrong PINs. Connect to
  the internet to unlock."); with the connection back, the right PIN opens the profile again.
- **Account deletion (API).** An account with a profile, a person and pictures, and an account with
  no profile: both are deleted with all their rows.
- **Production bundle with the API reachable** (dev app, developer mode off, minified): unlock,
  record an expense, Home, Reports, Ledger, Accounts, People, Settings.
- **The release APK itself** (`./gradlew assembleRelease`, 118 MB with all four processor types):
  installs over the dev build, starts, restores the session, unlocks with the PIN, shows Home,
  Ledger, Accounts, People, Reports and the menu from saved data with fonts and pictures in place,
  and refuses to save an expense with "No connection". It cannot reach an API on the computer: a
  release build only talks HTTPS.

Still to try:

- A release build against a real HTTPS API, signed with the store key (this one used the debug key),
  and the store's smaller per-processor package.
- The mail for a server error (same sender as the crash mail; checked by a test only).
- Deleting pictures from storage: no storage account is set on the computer, so only the rows were
  checked. Pictures stored outside our own storage are left alone on purpose.
- The crash report of a native crash: not caught, only JavaScript errors are.
- French on the crash screen and the new PIN message.

## 14. Design fixes before launch (28 Dec)

Seven things from the design review of the finished app. Tried on the phone (Meizu Note 21, dark,
English, the first two also in French).

Tried:

- **Two add buttons.** The green button above the tab bar now says what it adds ("Add account",
  "Add person", "Create fund"; "Ajouter une personne", "Créer un fonds" fit in French).
- **Ledger totals against the list.** Both halves of a transfer carry the blue transfer mark and a
  plain amount: the arriving half no longer looks like income. The totals are named "Income" and
  "Expenses" as on Home, since that is what they count.
- **One problem, three messages.** A screen that cannot load without a connection shows the "No
  connection" pill and its own "Couldn't load" with "Try again", and no toast. A save that fails
  still shows its toast.
- **Toast over the month selector.** It was the toast of the point above; it no longer comes.
- **A month that could not load** said "No matching entries" (the month before it, left on screen).
  It now says "Couldn't load".
- **Button over the last field.** The page fades out under a floating button (new account form:
  the Notes field fades, and scrolls clear of the button).
- **Bare spinner on the Ledger.** The outline of a day of entries shows where the list will come.
- **Empty middle.** The unlock screen centres its picture, title and dots above the keypad; Welcome
  keeps the logo on top and centres the picture and title above the buttons.

Second pass, same day (light mode, English):

- **Light mode for all seven.** Add buttons (accounts, funds, people), Ledger rows and totals, the
  loading outline, the offline "Couldn't load" with its pill and no toast, the fade on the new
  account form, the unlock screen and Welcome: all read well.
- **Money set aside in a fund** still showed its arriving half as a green "+500" under
  "Income 0". Fixed: any arriving half of a move inside the user's own money keeps its sign and
  loses the green (it was done for account transfers only).
- **The fade on other pages:** shared fund form (three steps), Places, Templates, Collections,
  record expense, transfer, Suggestions, a help topic (its last row fades and scrolls clear), a
  person, an entry's details. While the keyboard is open the button sits under the page (as before),
  so there is no fade then.
- **Labelled button elsewhere:** "Create category", "Create tag" and "New shared fund" (a shared
  fund "Test shared" was created on the test profile for this). On a long list the wider button
  covers the right end of one row until the list is scrolled; the last row scrolls clear.
- **Change PIN and create PIN:** enter, set and confirm steps are centred (the PIN was removed and
  set again to the same one).
- **A small phone**, approximated by drawing the app in a 360 by 640 box for the test (no small
  phone or emulator here). Two faults found and fixed for screens shorter than about 760:
  the PIN pad's last row ("0", delete) needed a scroll, so a short screen now drops the profile
  picture and uses lower keys and the whole pad fits; and the Welcome tagline fell below the
  buttons' edge, so a short screen gets a smaller picture. The labelled buttons fit at 360 wide.

Still to try:

- A real small phone (or an emulator): the box cannot show the side menu or the tab bar truly,
  they size themselves from the real screen. Check the menu scrolls to "Sign out", and the PIN
  screens and Welcome between 640 and 760 tall, also with a large font size.
- The first account row on a short screen: the "Add account" button covers its right end until
  the list is scrolled.
- Stepping to another month: decided in section 15 (the outline shows, the previous month's entries
  no longer stay under the new title; typing in a search keeps its rows). To try there.
- Dark mode for the short-screen PIN pad and Welcome (they were tried in light only).

## 15. Settings, lend and borrow from the + button, loading states (28 Dec)

The three designs added to the prototype on 28 Dec (`settings.js`, the "Lend and borrow" list in
`people.js`, `loading.js`). Built and checked with lint, types and tests, then partly tried on the
phone on 29 Dec: see "Tried on the phone, 29 Dec" at the end of this section. What is listed under
"Still to try" and not named there was not tried.

Before trying:

- Rebuild the dev app (`pnpm android`): five native packages were added (`expo-notifications`,
  `expo-sharing`, `expo-print`, `expo-file-system`, and `expo-haptics` for the haptics below). The dev app installed before them stops at
  the first screen that needs one. The store build needs a new build too, an update over the air
  cannot carry them.
- Run the API from `next-modules` with its change: `GET /profiles` now also answers
  `accountCount` and `entryCount` (called once against the local API: both come back).

Decided while building, to confirm:

- "Lock again" starts on "After 1 minute", not "Right away" as the prototype's sample shows: a
  lock closes the open pages, so "Right away" loses a half-filled form each time the user looks at
  another app. "Right away" is one tap away.
- "Privacy" and "Terms" are not shown: there are no addresses to open yet. Fill `LEGAL` in
  `src/features/settings/index.ts` and the two rows appear.
- The reminder's time is a whole hour, 06:00 to 23:00.
- With "Skip when I already recorded" on, the reminders of the next 14 days are planned each time
  the app is opened or left. A phone that does not open the app for 14 days gets no reminder after
  that, and an entry recorded on another phone does not cancel today's.
- The reminder can come some minutes after the hour: the app does not ask for Android's exact
  alarm access, which is off by default on recent Android and is meant for clocks and calendars.
- The reminder has no icon of its own yet: Android draws the app icon in one colour, which can
  come out as a plain square. It needs a white-on-transparent picture given to the
  `expo-notifications` plugin in `app.json` (`icon`), then a new build.
- An edit form and a money screen (reconcile, move, record) still wait for the fresh record: only
  pages that show open on the saved copy, so an old copy can never be saved over a newer one.

Still to try, Lend and borrow from the + button:

- With people: + then "Lend money" or "Borrow money" lists the people in the sheet; search; a tap
  opens the record page for that person with the kind chosen; back returns to the list.
- A name no one has: "Add “name”" opens the person form with the name filled, "Save and continue"
  goes on to the amount.
- With nobody in People: "Add the person first" with its two ways (contacts, by hand) and "Not
  now"; choosing several contacts, then the loan for the last one.
- Leaving the half-filled person form asks before discarding and comes back to the sheet.
- French for all of it.

Still to try, Settings:

- The hub: green card with picture, name, country and currency; "Name and photo" and "Profile
  lock" (amber when there is no lock); language and appearance sheets; "Hide balances"; "Home
  shortcuts"; the version at the foot. Light and dark, English and French, a small phone.
- Name and photo: rename, change and remove the picture, the locked country and currency field.
- Profile lock: set a PIN, change it, remove it, fingerprint on and off, the page when there is no
  PIN. "Lock again": each of the four choices, with the app left for less and for more than the
  time, and while a system screen the app opened is in front (photo picker, fingerprint, share
  sheet, notification permission): these must not lock. "Forgot the PIN? Reset it by email" locks
  the profile and lands on the reset pages.
- Daily reminder: turning it on asks the phone's permission (Android 13 and later); refusing shows
  the notice with "Open phone settings"; the notification comes at the hour chosen, in the app's
  language; a tap opens the app; with "skip" on and an entry recorded today, none comes.
- Profiles: switch to another one (locked and open), "Make default", delete with the counts of
  accounts and entries, a locked profile asks its PIN first, deleting the profile in use returns to
  the profile list, the only profile cannot be deleted, "Create a profile".
- Password: change it, wrong current password.
- "Sign out everywhere": confirm, then this phone is signed out too; a second phone signed in with
  the same account must be asked to sign in again.
- Export: each period, the count shown before exporting, CSV opened in a spreadsheet in English
  and in French (semicolons and decimal commas in French, accents right), PDF, "Include notes and
  tags" on and off, a period with no entries, more than 100 entries, the share sheet cancelled.
- Delete account: the list of what is erased with its counts, "Export your entries first", then
  the deletion itself on a throwaway account.
- Sign out from the hub.

Still to try, loading states (slow the connection down to see them):

- Lists and pages: nothing for the first fifth of a second, then three fading outline rows where
  the spinner or the blank page was (Home, Accounts, People, Funds, Shared funds, Places,
  Collections, Templates, Labels, Reports, statements and histories, the side menu's profiles, the
  people list of the + sheet). After about 8 seconds: "Still loading" with "Try again".
- Saved copy first: Home, the lists and the pages of an account, person, fund, shared fund, place,
  collection and template open at once on what the phone already has (a page never opened before
  opens on its row of the list), then the fresh figures replace it. Check nothing jumps badly, and
  that a fund's number of accounts is not said before it is known.
- The thin moving line under the status bar while an answer is on its way; still, not moving, with
  "Remove animations" on in the phone's settings.
- Ledger: another month or another filter goes back to the outline, never the previous month's
  entries under the new title; typing in a search keeps the rows until the answer comes, with no
  flicker.
- "Load more": outline rows where the next entries will land.
- The record buttons say "Recording…" while the entry is saved (expense and income, transfer,
  lend and borrow).
- After signing out and in with another account, nothing of the first account shows for a moment.

Haptics (added after the three designs, `src/lib/haptics.ts`), tried on the phone 29 Dec (Meizu
Note 21, Android 14) by reading the phone's own vibration log after each touch, since a test over
USB cannot feel the phone:

- Three feels, each a different effect in the log. A light tick for a touch that changes
  something: PIN keys, switches and their rows (Settings and the side menu), the language and
  appearance choices, a row of a picker sheet, chips, a day and a month step in the calendar, the
  month arrows, changing tab, the + button. A click ("done") when the PIN is right. A double click
  ("refused") for a wrong PIN.
- The tick was first the same click as "done" on this phone; it is now the lighter tick so the two
  differ.
- Plain buttons and list rows are left without, on purpose: a tick on every touch stops meaning
  anything.
- Found and fixed on the way: a tab opened for the first time more than 8 seconds after unlocking
  showed its loading outline already saying "Still loading". The wait is now counted from when the
  screen is shown.
- Also seen working on the way, in the rebuilt app: unlock, the four tabs, another month on the
  Ledger, "Lend to" with its people list from the + button, the Settings hub in English and
  French, the expense form's account and date sheets.

Still to try, haptics:

- In the hand: whether the tick is strong enough to feel and the three are told apart. They are
  the phone's own effects, so they follow its "Touch feedback" setting (it was on for the test).
- A switch that also saves (fingerprint): tick, then "done".
- An iPhone.

Tried on the phone, 29 Dec (Meizu Note 21, Android 14, light mode, English, local API), second
pass over Settings and the saves:

- "Done" and "refused" after real saves, read in the vibration log: renaming the profile, "Make
  default", recording an expense give the click; a wrong current password gives the double click
  with "Your current password is incorrect".
- Name and photo: rename saved and shown on the hub (then put back).
- Profile lock: "Right away" locks as soon as the app is left; "After 1 minute" does not lock after
  3 seconds away. Left on "After 1 minute".
- Daily reminder: the time sheet; turning it on raises the phone's permission question; closing
  the question without allowing leaves the switch off and shows the notice with "Open phone
  settings". Allowing, and the notification itself, were not tried.
- Profiles: the menu, "Make default" both ways (Personal is the default again), the delete
  confirmation with its counts and "You confirm with its PIN" (cancelled, nothing deleted).
- Password: only the wrong current password. Sign out everywhere and Delete account: the
  confirmation and the page were opened, nothing confirmed.
- Export: "This month" (21 entries) and "Last month" (0, button off, "Nothing was recorded in this
  period"); the CSV has the header and 21 rows; the PDF lists the same 21; the share sheet opens
  and was closed without sharing.
- "Recording…" with the spinner on the expense form's button while the entry is saved.

Found and fixed during that pass:

- **The whole app stopped answering taps after "Make default"** (about one try in three on the
  local API). A fault in `@gorhom/bottom-sheet` 5.2.14, the latest version: when the page behind a
  closing sheet is drawn again at the moment the sheet finishes closing (here the list reloading
  after the save), the library puts the closed sheet back on screen and never removes it, and its
  invisible backdrop takes every touch until the app is restarted. Any sheet that closes and saves
  could do it. Fixed with a pnpm patch of the library
  (`patches/@gorhom__bottom-sheet@5.2.14.patch`, three lines in `BottomSheetModal.tsx`). After the
  patch: 16 tries in a row without it, and the library's log shows the late redraw still arriving
  and being ignored. The patch is JavaScript only, so an update over the air carries it. When the
  library is upgraded the patch must be checked again.
- The PDF broke every date over two lines: the date column no longer wraps.
- The button of a template's review step and of a shared fund's entry kept its label while saving:
  both now say "Recording…" like the other record buttons (not seen on the phone after the change).

Left on the test account by that pass: two expenses of 100 XAF on 29 Dec in "Personal" (one from
the "Transport" template), and two wrong PIN tries on "Test2" (the count goes back to zero at the
next right PIN).

Seen once and not explained (29 Dec, 11:12): a PDF export of "All time" (23 entries) spun for
ten minutes. The entries had been fetched and the phone's PDF step had created its file, but
never wrote into it and never answered; its renderer had not crashed. Fifteen more exports after
it all worked in about a second (same period, same entries, also when leaving the app right after
the tap), so the cause was not found. The PDF step now gives up after 30 seconds with "Something
went wrong. Try again." instead of spinning for ever (that path was not seen on the phone).

The exported PDF was redrawn (design `export-pdf.js`, group "Exported PDF"): A4, the mark and the
date it was made, the profile, the days covered, money in, money out and net amount, then four
columns with the note as the title and the category and tags under it. Seen in files made on the
phone (Meizu Note 21, Android 14, web view 159): English and French, notes on and off, "This
month" and "All time", two pages with the column names repeated and "Page 1 of 2" at the foot.

Still to try after that pass:

- PDF export many times over, on other phones: note when and how often it fails.
- The new PDF on an old Android (web view before 131): it should be the same page without the
  foot. On an iPhone: nothing of it was seen there; check the size of the text (`PDF_ZOOM`), the
  margins, and that no foot is expected.
- The new PDF printed on paper in black and white, with more than 100 entries, with a long note
  and a long account name, and in a currency with decimals.

- A sheet that closes and saves, many times over, on a real connection: person, account and fund
  menus, the pickers of the record forms. Nothing should stay over the page.
- The reminder allowed, and the notification at its hour.
- Dark mode, French and a small phone for the Settings pages.

## 16. Opening time and smooth movement (29 Dec)

Measured on the Meizu Note 21 (Android 14, screen at 90 pictures a second). Opening time was read
on the release build of 28 Dec; movement was compared before and after with the dev build running
the production script, so its figures are worse than a store build and only good for comparing.

- Opening, release build, good Wi-Fi: 2.4 to 3.3 seconds to the unlock screen. The app waited for
  the update check before drawing anything (0.4 s there, up to 5 s on a poor network). The wait is
  now 0 (`updates.fallbackToCacheTimeout` in `app.json`): the app opens at once and an update shows
  on the opening after the one that fetched it.
- The fonts are packed into the Android app (`expo-font` plugin, files named after their family) so
  the first screen does not wait for them. An iPhone still loads them at start.
- The "+" sheet: late on 62 to 69 pictures in 100 before, 41 to 45 after; a typical picture took 93
  to 97 ms before, 32 to 34 ms after. The menu: 17 late in 100 before, 8 to 9 after. Two causes,
  each proved alone: the corner of the page behind was rounded a little more on every picture, and
  the sliding surfaces had a wide soft shadow that Android draws again on every picture. The corner
  is now round at once and the three shadows are left out on Android (`movingShadow`).
- Opening a screen and changing tab did not change: 20 and 30 late in 100 in the test mode, 18 and 8
  on the release build. The time goes into building the new screen, not into drawing. Not fixed.

Not seen on a phone: the wait of 0 and the packed fonts, which need a new store build (they were
read in the resolved build settings only).

Still to try:

- A new store build: time to the unlock screen on Wi-Fi and on weak mobile data, and that the
  text is in the right font from the first picture.
- An update published after that build: it must show on the second opening, not the first.
- The "+" sheet, the other sheets and the menu on the store build, on a slower phone and on an
  iPhone (nothing of this was seen there; the iPhone keeps its shadows).
- The look without the shadows in dark mode, and the corner of the page behind a sheet or the menu:
  it is round from the first picture of the move.

## 17. Held looks and pages that give under a drag (29 Dec)

All 123 pressable controls were read in the code and a sample was held on the phone (Meizu Note
21, light mode). Three looks were wrong and about forty controls had none:

- A held row in a card showed a seam: its tint was three layers. It is one surface now (`rowTint`).
- A floating button (the one over the page on a `Desk` page) sank inside its own shell, which showed
  as a pale frame around it. The shell goes while the button is held.
- A held tab faded as if it were switched off. It sinks like the other icon controls.
- Text links and bare icons with no held look now dim (`fade`); chips, swatches, icon cells, photo
  pickers and round buttons now sink; the fund row and the contact rows take the pressed colours.
- Left as they were: the switches (the knob moves), the shade behind sheets and the menu, the code
  field, the toast.

Pages: every `Screen` and `Desk` page, the four tabs, the fund and shared-fund lists, the contacts
list and the menu now stretch under a drag even when their content fits the screen (Android only
stretches a page that can scroll, so those two frames are a hair taller than the screen). On the
four tabs a pull down at the top still shows the refresh circle, not a stretch.

Seen on the phone after the change: the row tint on Home and in Settings, the dimmed profile name
and "Total balance", the held tab, the held "Create a profile" button without its frame, and the
short Profiles page stretching both ways.

Still to try:

- Dark mode for all of the above, and French (longer labels in the chips and segments).
- The held looks not seen on the phone: calendar days and quick days, colour and icon pickers, the
  segments in People and Labels, the photo pickers, the contact rows, the fund row, the eye of a
  password field, the links in an entry's details.
- A row tint inside a sheet (the pickers), and on the dark green cards.
- A short page after a drag up: it may rest a few pixels higher until the next drag.
- A page with the keyboard open, and a page with a floating button, under a drag.
- An iPhone: pages already bounce there; the held looks were not seen on one.

Fixed after that pass: the hair of extra height let a row that can grow take a short `Desk` page's
whole spare height. On Templates it pushed the list to the bottom, under an empty screen. The
content of a `Desk` page now has its own box. Seen on the phone in French: Templates at rest,
dragged, held, filtered, with nothing found, its search, its two sheets and the archived list.
Not seen: the favourites rail and the first-template page (the test profile has neither).

The extra height was then a share of the page (100.2%), which Android worked out before making room
for the footer. On the unlock page it pushed the PIN pad's last row (0 and delete) out of sight. It
is now measured (`useStretch`, one pixel more than the page). Every `Desk` page was opened on the
phone in French and light mode, except those that need a place, a shared-fund entry or a
contributor: `places/[id]`, `places/history`, `places/summary`, `shared/item`,
`shared/contributor`. Of the `Screen` pages only the unlock and forgotten-PIN pages were seen; the
sign-in, sign-up and first-profile pages are left to try, best on a small phone too.

## 18. A held row takes the shape of what holds it (29 Dec)

A held row drew its tint as a small rounded box of its own: its corners did not follow the card's,
it stood at uneven distances from the card's border, and the thread beside ledger entries jumped
sideways while held. Now the tint runs the whole width of the card and the card cuts it to its own
border and corners (`rowTint`, `Panel` clips); in a sheet and in the side menu it runs from edge to
edge. Cards no longer keep top or bottom room of their own around rows, so the tint of a first or
last row reaches the border.

Seen held on the phone (French, light mode): ledger and Home entries (first, middle, last row),
Settings, All tools, Help, Categories, the template options and filter sheets, the account picker's
card, the side menu. Cards and list cards (funds, accounts, templates, collections) keep their own
shape when held and were left as they were.

Still to try:

- Dark mode.
- Rows not held on the phone: people list, shared-fund contributors, report rows that open a
  breakdown, the lend and borrow choices, an entry's detail rows, export choices.
- A card built by hand around rows (not `Panel`): a held row's tint would pass its border. Two were
  found and now clip: the options card of the side menu (language, appearance), where the tint ran
  out of the card on both sides, and the details card of the entry forms. Seen held on the phone
  after the fix: the three language options and the details rows of a new expense.

## 19. Drawn avatars (29 Dec)

A person or a typed-in contributor without a photo now shows a portrait in the design's own style. The
API draws it (`GET /avatars/portrait/<seed>.svg`) and names it in `avatar` and `tempContributorAvatar`;
`image` still means a real photo. Seen on the phone in English, light mode: People, a person, the edit
form, a shared fund and its contributors. A picture shown twice at once on its first load sometimes
failed one of the two: it is tried again.

A real photo was tried too: picked from the gallery, cropped, shown in the form; one stored on the web
shows in the list, on the person and in the form; a broken link gives the initials. Sending it failed,
for people, places, collections and profiles alike, with a false "No connection": Expo's fetch refuses
React Native's file format. Fixed in `photoForm`; the API now receives the file.

Still to try: the whole upload on an API with Cloudinary keys (the local one has none); the camera; a
phone contact's picture; no network on the first load (initials expected); dark mode; an iPhone.
