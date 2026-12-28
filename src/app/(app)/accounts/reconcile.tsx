import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { SpotArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, Button, DaySheet, ListOutline, Notice } from '@/components/ui';
import { kindLine, useAccount, useStepBack } from '@/features/accounts';
import { AccountDisc, Outcome } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Amount, Panel } from '@/features/home/ui';
import { DetailInput, DetailRow } from '@/features/labels/fields';
import { AmountCard, Line } from '@/features/people/ui';
import { loadCurrencies, useLoad } from '@/features/profiles';
import { AccountHero, DashedLine } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toAmount, toIsoDate } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';

/** Reconcile balance (design aReconcile / aLess / aMore / aMatch / aAdjusted). */
export default function Reconcile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { account } = useAccount(id);
  const { data: currencies } = useLoad(loadCurrencies);
  const { submit, busy } = useSubmit();
  const [actual, setActual] = useState('');
  const [day, setDay] = useState(() => toIsoDate(new Date()));
  const [dating, setDating] = useState(false);
  const [note, setNote] = useState('');
  const [step, setStep] = useState<'enter' | 'compare' | 'done'>('enter');
  const toEnter = useCallback(() => setStep('enter'), []);
  useStepBack(step === 'compare', toEnter);

  if (!account)
    return (
      <Desk title={t('accounts.reconcile')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const decimals = currencies?.find((c) => c.code === account.currency)?.decimals ?? 2;
  const recorded = Number(account.currentBalance ?? 0);
  const real = toAmount(actual || '0');
  // Cents do not subtract exactly: 0.3 - 0.1 must not leave a tail.
  const delta = Number((real - recorded).toFixed(decimals));
  const allocated = Number(account.allocatedBalance ?? 0);
  const today = toIsoDate(new Date());
  // What the user counted is always shown; the recorded balance follows "hide balances".
  const money = (v: number) => formatMoney(v, account.currency, lang);
  const held = (v: number) => formatMoney(v, account.currency, lang, { hidden });

  const adjust = async () => {
    const r = await submit(
      () =>
        api.post('/accounts/{id}/reconcile', {
          params: { id },
          body: {
            actualBalance: real,
            ...(day === today ? {} : { reconciliationDate: day }),
            ...(note.trim() ? { notes: note.trim() } : {}),
          },
        }),
      { quiet: true },
    );
    if (r.ok) setStep('done');
  };

  if (step === 'compare' && delta === 0)
    return (
      <Outcome
        id={id}
        art={<SpotArt name="scale" size="done" />}
        title={t('accounts.matchTitle')}
        text={t('accounts.matchText')}
      >
        <Line first label={account.name} value={held(recorded)} />
      </Outcome>
    );

  if (step === 'done')
    return (
      <Outcome
        id={id}
        art={<SpotArt name="abacus" size="done" />}
        title={t('accounts.adjustedTitle')}
        text={t('accounts.adjustedText')}
      >
        <Line first label={t('accounts.previous')} value={held(recorded)} />
        <Line
          label={t('accounts.adjustment')}
          value={formatMoney(delta, account.currency, lang, { hidden, signed: true })}
        />
        <Line label={t('accounts.newBalance')} value={held(real)} />
      </Outcome>
    );

  if (step === 'compare') {
    const down = delta < 0;
    const tone = down ? colors.tints.rose : colors.tints.mint;
    const blocked = real < allocated;
    return (
      <Desk
        title={t('accounts.reviewAdjust')}
        onBack={toEnter}
        float
        footer={
          blocked ? (
            <Button label={t('accounts.checkAmount')} onPress={toEnter} />
          ) : (
            <Button label={t('accounts.adjust')} loading={busy} onPress={adjust} />
          )
        }
        link={{ label: t('common.cancel'), onPress: () => router.back() }}
      >
        <View
          style={{
            alignItems: 'center',
            marginVertical: 22,
            padding: 24,
            borderRadius: 22,
            backgroundColor: tone.bg,
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 6,
              bottom: 6,
              left: 6,
              right: 6,
              borderWidth: 1.4,
              borderStyle: 'dashed',
              borderColor: `${tone.fg}47`,
              borderRadius: 17,
            }}
          />
          <Icon name={down ? 'outgoing' : 'incoming'} color={tone.fg} size={25} />
          <AppText
            variant="label"
            style={{ color: tone.fg, fontSize: 14, marginTop: 8, marginBottom: 6 }}
          >
            {t(down ? 'accounts.decrease' : 'accounts.increase')}
          </AppText>
          <Amount
            text={money(Math.abs(delta))}
            currency={account.currency}
            size={31}
            unit={15}
            color={tone.fg}
          />
        </View>
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <Line first label={t('accounts.account')} value={account.name} />
          <Line label={t('accounts.recorded')} value={held(recorded)} />
          <Line label={t('accounts.actual')} value={money(real)} />
          <Line label={t('accounts.date')} value={formatDate(day, lang, 'medium')} />
          {note.trim() ? <Line label={t('accounts.note')} value={note.trim()} /> : null}
        </Panel>
        {blocked ? (
          <Notice kind="error" text={t('accounts.belowAllocated', { amount: held(allocated) })} />
        ) : (
          <Notice text={t('accounts.adjustNotice')} />
        )}
      </Desk>
    );
  }

  return (
    <Desk
      title={t('accounts.reconcile')}
      help="reconcile"
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('accounts.compare')}
          disabled={!actual}
          onPress={() => setStep('compare')}
        />
      }
    >
      <View style={{ marginTop: 10, marginBottom: 12 }}>
        <AccountHero
          type={account.type}
          mark={<AccountDisc account={account} size={60} />}
          title={account.name}
          subtitle={kindLine(account, t)}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              gap: 12,
              marginTop: 13,
              paddingTop: 11,
            }}
          >
            <DashedLine color="#ffffff3d" />
            <AppText variant="small" style={{ color: colors.hero.sub }}>
              {t('accounts.recorded')}
            </AppText>
            <View style={{ flexShrink: 1 }}>
              <Amount
                text={held(recorded)}
                currency={account.currency}
                size={21}
                unit={12}
                color={colors.hero.amount}
              />
            </View>
          </View>
        </AccountHero>
      </View>
      <AmountCard
        label={`${t('accounts.actual')} · ${account.currency}`}
        value={actual}
        onChange={(v) => setActual(sanitizeAmount(v, decimals))}
      />
      <AppText variant="small" style={{ marginTop: 6 }}>
        {t('accounts.actualHint')}
      </AppText>
      <Panel style={{ marginTop: 14, paddingVertical: 2, paddingHorizontal: 14, borderRadius: 22 }}>
        <DetailRow
          first
          icon="calendar"
          tail="down"
          label={
            day === today
              ? `${t('accounts.today')} · ${formatDate(day, lang, 'medium')}`
              : formatDate(day, lang, 'medium')
          }
          onPress={() => setDating(true)}
        />
        <DetailInput
          icon="edit"
          label={t('accounts.note')}
          value={note}
          onChangeText={setNote}
          placeholder={t('tx.notePlaceholder')}
          maxLength={500}
        />
      </Panel>
      <DaySheet
        visible={dating}
        title={t('accounts.date')}
        value={day}
        onPick={setDay}
        onClose={() => setDating(false)}
      />
    </Desk>
  );
}
