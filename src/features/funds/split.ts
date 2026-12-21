/** One account of a split payment, with the amount as typed. */
export type SplitRow = { accountId: string; amount: string };

const cents = (v: number) => Math.round(v * 1000);

/** Where a split stands: what the rows add up to, what is left (negative: too much), which ask for more than they hold. */
export function splitState(total: number, rows: { amount: number; available: number }[]) {
  const given = rows.reduce((n, r) => n + cents(r.amount), 0);
  return {
    given: given / 1000,
    left: (cents(total) - given) / 1000,
    over: rows.map((r) => cents(r.amount) > cents(r.available)),
  };
}

/** A first proposal: the chosen account gives all it can, then the fullest ones until it is paid. At least two. */
export function spread(
  total: number,
  accounts: { id: string; available: number }[],
  firstId?: string,
): SplitRow[] {
  const order = accounts
    .filter((a) => a.available > 0)
    .sort(
      (a, b) => Number(b.id === firstId) - Number(a.id === firstId) || b.available - a.available,
    );
  const rows: SplitRow[] = [];
  let left = cents(total);
  for (const a of order) {
    if (left <= 0 && rows.length > 1) break;
    const part = Math.min(left, cents(a.available));
    rows.push({ accountId: a.id, amount: part > 0 ? String(part / 1000) : '' });
    left -= part;
  }
  return rows;
}
