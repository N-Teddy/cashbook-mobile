import { useEffect, useState } from 'react';

/** Which half of My money is shown (design moneyTabs). No other imports: home and accounts use it. */
export type MoneyTab = 'accounts' | 'funds' | 'shared';
let moneyTab: MoneyTab = 'accounts';
const watchers = new Set<(v: MoneyTab) => void>();

export function setMoneyTab(next: MoneyTab) {
  moneyTab = next;
  for (const w of watchers) w(next);
}

export function useMoneyTab() {
  const [value, setValue] = useState(moneyTab);
  useEffect(() => {
    watchers.add(setValue);
    setValue(moneyTab);
    return () => {
      watchers.delete(setValue);
    };
  }, []);
  return value;
}
