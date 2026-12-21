import { useState } from 'react';
import type { Fund } from '@/api';
import { Button, DateField, Notice } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { AmountCard } from '@/features/people/ui';
import { useI18n } from '@/i18n';
import { currencyDecimals, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { Preview } from './ui';

/** Set, change or remove a savings target (design fTarget / fEditGoal). */
export function TargetForm({
  fund,
  goal,
  date,
  currency,
  busy,
  onBack,
  onSave,
  onRemove,
}: {
  fund: Pick<Fund, 'type' | 'icon' | 'color' | 'name'>;
  goal: number;
  date: string | null;
  currency: string;
  busy?: boolean;
  onBack: () => void;
  onSave: (goal: number, date: string | null) => void;
  /** Shown when a target is already set. */
  onRemove?: () => void;
}) {
  const { t } = useI18n();
  const [amount, setAmount] = useState(goal ? String(goal) : '');
  const [day, setDay] = useState(date);
  const [error, setError] = useState(false);

  return (
    <Desk
      title={t(goal ? 'funds.editTargetTitle' : 'funds.setTargetTitle')}
      onBack={onBack}
      float
      footer={
        <Button
          label={t('funds.saveTarget')}
          loading={busy}
          onPress={() => {
            const value = toAmount(amount || '0');
            if (value <= 0) setError(true);
            else onSave(value, day);
          }}
        />
      }
      link={onRemove && { label: t('funds.removeTarget'), onPress: onRemove }}
    >
      <Preview fund={fund} />
      <AmountCard
        label={t('funds.targetIn', { currency })}
        value={amount}
        onChange={(v) => {
          setAmount(sanitizeAmount(v, currencyDecimals(currency)));
          setError(false);
        }}
      />
      <DateField
        label={t('accounts.optional', { label: t('funds.targetDate') })}
        title={t('funds.targetDate')}
        kind="future"
        optional
        value={day}
        onChange={setDay}
      />
      {error ? <Notice kind="error" icon="warn" text={t('funds.errors.target')} /> : null}
      <Notice text={t('funds.targetHint')} />
    </Desk>
  );
}
