# Built on `next-modules`: what was tested and what is left to try

## Progress

| # | Step | State |
| --- | --- | --- |
| 1 | Transactions and Ledger | done, tested on the phone 19 Dec |
| 2 | Categories and Tags | todo |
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

- Category, tags, place and collection fields on the form, the review and the details; the
  filter bar on the history ("Collection, category, tags & place") and the category / tag history
  pages: modules 2, 6 and 7.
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
