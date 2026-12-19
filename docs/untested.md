# Built on `next-modules`: what was tested and what is left to try

## Progress

| # | Step | State |
| --- | --- | --- |
| 1 | Transactions and Ledger | done, tested on the phone 19 Dec |
| 2 | Categories and Tags | done, tested on the phone 19 Dec |
| 3 | Funds | todo |
| 4 | People: fund source | todo |
| 5 | Shared funds | todo |
| 6 | Places | todo |
| 7 | Collections | todo |
| 8 | Templates | todo |
| 9 | Reports and review | todo |
| 10 | Design review pass | todo |
| 11 | Refactor and structure | todo |

## 1. Transactions and Ledger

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
