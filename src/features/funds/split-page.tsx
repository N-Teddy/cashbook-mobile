import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Account, Fund } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, DashedLine, Input, Notice, sink } from '@/components/ui';
import { AccountPicker, AccountStamp } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { AccountHero } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { currencyDecimals, formatMoney, toAmount } from '@/lib/format';
import { groupDigits, sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';
import { type SplitRow, splitState } from './split';
import { FundDisc } from './ui';

/** A payment taken from several accounts of a fund (design fSplit / fSplitPick). */
export function SplitPage({
  fund,
  total,
  currency,
  accounts,
  availableIn,
  start,
  onApply,
  onSingle,
  onBack,
}: {
  fund: Fund;
  total: number;
  currency: string;
  accounts: Account[];
  availableIn: (a: Account) => number;
  start: SplitRow[];
  onApply: (rows: SplitRow[]) => void;
  /** Back to paying from one account. */
  onSingle: () => void;
  onBack: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const [rows, setRows] = useState(start);
  // The row whose account is being changed; -1 adds one.
  const [slot, setSlot] = useState<number | null>(null);
  const [error, setError] = useState<string>();
  const money = (v: number) => formatMoney(v, currency, lang);
  const list = rows.flatMap((r) => {
    const account = accounts.find((a) => a.id === r.accountId);
    return account ? [{ ...r, account }] : [];
  });
  const { given, left, over } = splitState(
    total,
    list.map((r) => ({ amount: toAmount(r.amount || '0'), available: availableIn(r.account) })),
  );
  const change = (next: SplitRow[]) => {
    setRows(next);
    setError(undefined);
  };
  const apply = () => {
    const paying = rows.filter((r) => toAmount(r.amount || '0') > 0);
    const low = over.indexOf(true);
    if (low >= 0)
      return setError(
        t('funds.split.over', {
          amount: money(availableIn(list[low].account)),
          name: list[low].account.name,
        }),
      );
    if (left !== 0) return setError(t('funds.split.mismatch', { amount: money(total) }));
    if (paying.length < 2) return setError(t('funds.split.two'));
    onApply(paying);
  };

  return (
    <Desk
      title={t('funds.split.title')}
      onBack={onBack}
      float
      footer={<Button label={t('funds.split.apply')} onPress={apply} />}
      link={{ label: t('funds.split.single'), onPress: onSingle }}
    >
      <View style={{ marginTop: 6 }}>
        <AccountHero
          mark={<FundDisc fund={fund} size={60} />}
          title={fund.name}
          subtitle={t('funds.split.from')}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 10,
              marginTop: 18,
              paddingTop: 12,
              paddingBottom: 9,
            }}
          >
            <DashedLine color="#ffffff3d" />
            <AppText variant="small" style={{ color: colors.hero.sub, fontSize: 13 }}>
              {t('funds.split.total')}
            </AppText>
            <AppText
              variant="bodyStrong"
              style={{ color: '#ffd98a', fontSize: 20, fontVariant: ['tabular-nums'] }}
            >
              {money(total)}
            </AppText>
          </View>
        </AccountHero>
      </View>
      <View
        accessibilityLiveRegion="polite"
        style={{ marginTop: 16, marginHorizontal: 4, marginBottom: 14, gap: 8 }}
      >
        <View
          style={{
            height: 7,
            borderRadius: 5,
            overflow: 'hidden',
            backgroundColor: `${colors.ink}17`,
          }}
        >
          <View
            style={{
              width: `${total > 0 ? Math.min(100, (100 * given) / total) : 0}%`,
              height: 7,
              borderRadius: 5,
              backgroundColor: '#398468',
            }}
          />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <AppText variant="small" style={{ fontSize: 13, fontWeight: '600' }}>
            {t('funds.split.of', { given: money(given), total: money(total) })}
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            {left ? null : <Icon name="check" color={colors.credit} size={14} />}
            <AppText variant="label" tone={left ? 'debit' : 'credit'} style={{ fontSize: 13 }}>
              {left > 0
                ? t('funds.left', { amount: money(left) })
                : left < 0
                  ? t('funds.split.tooMuch', { amount: money(-left) })
                  : t('funds.split.all')}
            </AppText>
          </View>
        </View>
      </View>
      <Panel style={{ paddingVertical: 2, paddingHorizontal: 13, borderRadius: 22 }}>
        {list.map((r, i) => (
          <View
            key={r.accountId}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 11 }}
          >
            {i ? <DashedLine color={colors.line} /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityHint={t('funds.split.change')}
              onPress={() => setSlot(i)}
              style={({ pressed }) => ({
                flex: 1,
                minWidth: 0,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                ...sink(pressed),
              })}
            >
              <AccountStamp account={r.account} size={40} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <AppText
                    variant="bodyStrong"
                    numberOfLines={1}
                    style={{ fontSize: 14.5, flexShrink: 1 }}
                  >
                    {r.account.name}
                  </AppText>
                  <Icon name="down" color={colors.muted} size={13} />
                </View>
                <AppText
                  variant="small"
                  tone={over[i] ? 'debit' : 'muted'}
                  numberOfLines={1}
                  style={{ fontSize: 11.5 }}
                >
                  {t('funds.split.available', { amount: money(availableIn(r.account)) })}
                </AppText>
              </View>
            </Pressable>
            <Input
              accessibilityLabel={t('funds.split.amountFrom', { name: r.account.name })}
              value={groupDigits(r.amount)}
              onChangeText={(v) =>
                change(
                  rows.map((x) =>
                    x.accountId === r.accountId
                      ? {
                          ...x,
                          amount: sanitizeAmount(v.replace(/,/g, ''), currencyDecimals(currency)),
                        }
                      : x,
                  ),
                )
              }
              placeholder="0"
              placeholderTextColor={colors.muted}
              keyboardType="decimal-pad"
              selectTextOnFocus
              style={{
                width: 98,
                height: 48,
                paddingHorizontal: 10,
                borderWidth: 1,
                borderColor: over[i] ? colors.warn : colors.line,
                borderRadius: 14,
                backgroundColor: colors.bg,
                color: colors.ink,
                fontSize: 14.5,
                fontWeight: '700',
                textAlign: 'right',
                fontVariant: ['tabular-nums'],
              }}
            />
            {rows.length > 2 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('funds.split.remove', { name: r.account.name })}
                onPress={() => change(rows.filter((x) => x.accountId !== r.accountId))}
                hitSlop={8}
                style={{ width: 26, height: 40, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="close" color={colors.muted} size={16} />
              </Pressable>
            ) : null}
          </View>
        ))}
      </Panel>
      {rows.length < accounts.length ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setSlot(-1)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            minHeight: 52,
            marginTop: 10,
            borderRadius: 20,
            borderWidth: 1.4,
            borderStyle: 'dashed',
            borderColor: '#90b396',
            ...sink(pressed),
          })}
        >
          <Icon name="plus" color={colors.link} size={17} />
          <AppText variant="label" style={{ fontSize: 14.5, color: colors.link }}>
            {t('funds.split.add')}
          </AppText>
        </Pressable>
      ) : null}
      {error ? <Notice kind="error" text={error} /> : null}

      <AccountPicker
        visible={slot !== null}
        title={t(slot === -1 ? 'funds.split.addTitle' : 'funds.split.change')}
        accounts={accounts}
        selected={slot === null ? undefined : rows[slot]?.accountId}
        amountOf={availableIn}
        locked={(a) =>
          rows.some((r, i) => r.accountId === a.id && i !== slot)
            ? t('funds.split.already')
            : availableIn(a) <= 0
              ? t('funds.split.none', { name: fund.name })
              : null
        }
        onPick={(a) => {
          change(
            slot === -1
              ? [
                  ...rows,
                  {
                    accountId: a.id,
                    amount: left > 0 ? String(Math.min(left, availableIn(a))) : '',
                  },
                ]
              : rows.map((r, i) => (i === slot ? { ...r, accountId: a.id } : r)),
          );
          setSlot(null);
        }}
        onClose={() => setSlot(null)}
      />
    </Desk>
  );
}
