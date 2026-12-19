import { useMemo, useState } from 'react';
import { View } from 'react-native';
import type { Fund } from '@/api';
import { Button, Notice, PickerSheet, SelectField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { AmountCard } from '@/features/people/ui';
import { useI18n } from '@/i18n';
import { currencyDecimals, formatDate, toAmount } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { targetMonths } from './index';
import { Preview } from './ui';

const NONE = 'none';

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
  const { t, lang } = useI18n();
  const [amount, setAmount] = useState(goal ? String(goal) : '');
  const [day, setDay] = useState(date);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState(false);
  // A date saved earlier stays offered even when it is not a month end.
  const days = useMemo(() => {
    const months = targetMonths();
    return [NONE, ...(date && !months.includes(date) ? [date] : []), ...months];
  }, [date]);
  const label = (d: string) => (d === NONE ? t('funds.noDate') : formatDate(d, lang, 'month'));

  return (
    <Desk
      title={t(goal ? 'funds.editTargetTitle' : 'funds.setTargetTitle')}
      onBack={onBack}
      footer={
        <View style={{ gap: 6 }}>
          <Button
            label={t('funds.saveTarget')}
            loading={busy}
            onPress={() => {
              const value = toAmount(amount || '0');
              if (value <= 0) setError(true);
              else onSave(value, day);
            }}
          />
          {onRemove ? (
            <Button kind="link" label={t('funds.removeTarget')} onPress={onRemove} />
          ) : null}
        </View>
      }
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
      <SelectField
        label={t('accounts.optional', { label: t('funds.targetDate') })}
        value={label(day ?? NONE)}
        onPress={() => setPicking(true)}
      />
      <View style={{ marginTop: 16 }}>
        {error ? (
          <Notice kind="error" icon="warn" text={t('funds.errors.target')} />
        ) : (
          <Notice text={t('funds.targetHint')} />
        )}
      </View>
      <PickerSheet<string>
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('funds.targetDate')}
        items={days}
        keyOf={(d) => d}
        labelOf={label}
        selected={day ?? NONE}
        onPick={(d) => setDay(d === NONE ? null : d)}
      />
    </Desk>
  );
}
