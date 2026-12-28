import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';
import { type ApiResult, api, type Fund } from '@/api';
import { BottomSheet, Button, EmptyState, ListOutline, Notice, PickerSheet } from '@/components/ui';
import { periodRange, useAccounts } from '@/features/accounts';
import { balanceOf, goalOf, type Move, removeStep, useFund, useFunds } from '@/features/funds';
import {
  FundDisc,
  FundHero,
  FundMark,
  fundLook,
  Progress,
  useAccountParts,
  useCountText,
} from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, Shortcut, TransactionThread } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useReport } from '@/features/reports';
import { CategoryBars } from '@/features/reports/ui';
import { useTransactions } from '@/features/transactions';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

type Ask = 'default' | 'archive' | 'delete' | 'used' | 'remaining' | 'restore' | 'only';
type Sheet = 'options' | 'add' | 'move' | 'replace' | 'pull';

/** Fund (design fDetail / fOptions / fAdd / fMove and its confirmations). */
export default function FundDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund, parts, reload } = useFund(id, true);
  const { funds } = useFunds();
  const { accounts } = useAccounts(true);
  const { items, total } = useTransactions({ fundId: id });
  const { submit, busy } = useSubmit();
  const count = useCountText();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const month = useReport({ fundId: id, ...periodRange('month') }).report;
  const ever = useReport({ fundId: id }).report;
  const accountParts = useAccountParts();
  const [removing, setRemoving] = useState<'archive' | 'delete'>('archive');

  if (!fund)
    return (
      <Desk title={t('funds.detailTitle')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const archived = !!fund.archivedAt;
  const spent = month?.cashFlow.totalExpense ? month : ever;
  const monthName = new Intl.DateTimeFormat(lang, { month: 'long' }).format(new Date());
  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const others = funds?.filter((f) => f.id !== id) ?? [];
  const held =
    parts?.flatMap((p) => {
      const account = accounts?.find((a) => a.id === p.accountId);
      return account ? [{ account, amount: p.allocatedAmount }] : [];
    }) ?? [];
  const leave = (go: () => void) => {
    setSheet(null);
    setAsk(null);
    go();
  };
  const begin = (kind: Move) =>
    leave(() => router.push({ pathname: '/funds/move', params: { id, kind } }));
  const open = (
    pathname:
      | '/funds/info'
      | '/funds/statement'
      | '/funds/spending'
      | '/funds/form'
      | '/funds/target',
  ) => leave(() => router.push({ pathname, params: { id } }));
  // Moving money to or from another fund needs one (design fOnly).
  const withOther = (go: () => void) => (others.length ? go() : leave(() => setAsk('only')));

  // Why the fund cannot be deleted, said on the row itself (design blockedRow()).
  const keep =
    total > 0
      ? t('funds.keep.used')
      : balanceOf(fund) !== 0
        ? t('funds.keep.remaining')
        : fund.isDefault && others.length
          ? t('funds.keep.replace')
          : null;

  // The design's order: a default fund hands the role over, then money must leave, then history decides.
  const tryRemove = (want: 'archive' | 'delete', f: Fund = fund) => {
    setRemoving(want);
    const step = removeStep(f, others.length, want, total);
    setSheet(step === 'replace' ? 'replace' : null);
    setAsk(step === 'replace' ? null : step);
  };

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    const r = await submit(call, { inline: ['ERR_FUND_HAS_TRANSACTIONS'] });
    if (!r.ok) {
      if (errorCode(r.error) === 'ERR_FUND_HAS_TRANSACTIONS') setAsk('used');
      return;
    }
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };

  type Confirm = Omit<ComponentProps<typeof PersonConfirm>, 'visible' | 'onClose' | 'busy'>;
  const confirms: Record<Ask, Confirm> = {
    default: {
      icon: 'star',
      tint: 'mint',
      title: t('funds.confirm.defaultTitle'),
      text: t('funds.confirm.defaultText', { name: fund.name }),
      action: t('accounts.makeDefault'),
      onConfirm: () => run(() => api.post('/funds/{id}/default', { params: { id } }), 'reload'),
    },
    archive: {
      icon: 'archive',
      tint: 'mint',
      title: t('funds.confirm.archiveTitle', { name: fund.name }),
      text: t('funds.confirm.archiveText'),
      action: t('funds.archive'),
      onConfirm: () => run(() => api.post('/funds/{id}/archive', { params: { id } }), 'back'),
    },
    restore: {
      icon: 'archive',
      tint: 'mint',
      title: t('funds.confirm.restoreTitle', { name: fund.name }),
      text: t('funds.confirm.restoreText'),
      action: t('funds.restore'),
      onConfirm: () => run(() => api.post('/funds/{id}/unarchive', { params: { id } }), 'reload'),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      danger: true,
      title: t('funds.confirm.deleteTitle', { name: fund.name }),
      text: t('funds.confirm.deleteText'),
      action: t('funds.delete'),
      onConfirm: () => run(() => api.delete('/funds/{id}', { params: { id } }), 'back'),
    },
    used: {
      icon: 'ledger',
      tint: 'mint',
      title: t('funds.confirm.usedTitle'),
      text: t('funds.confirm.usedText', { name: fund.name }),
      action: t('funds.confirm.usedAction'),
      onConfirm: () => setAsk('archive'),
    },
    remaining: {
      icon: 'coin',
      tint: 'mint',
      title: t('funds.confirm.remainingTitle'),
      text: t('funds.confirm.remainingText', { amount: money(balanceOf(fund)) }),
      action: t('funds.moves.release.title'),
      onConfirm: () => begin('release'),
      other: {
        label: t('funds.moveToOther'),
        onPress: () => withOther(() => begin('transfer')),
      },
    },
    only: {
      icon: 'folder',
      tint: 'mint',
      title: t('funds.confirm.onlyTitle'),
      text: t('funds.confirm.onlyText'),
      action: t('funds.create'),
      onConfirm: () => leave(() => router.push('/funds/form')),
    },
  };

  return (
    <Desk
      title={t(archived ? 'funds.archivedTitle' : 'funds.detailTitle')}
      onBack={() => router.back()}
      right={
        archived ? undefined : (
          <RoundButton icon="more" label={t('funds.options')} onPress={() => setSheet('options')} />
        )
      }
      footer={
        archived ? (
          <Button label={t('funds.restore')} onPress={() => setAsk('restore')} />
        ) : undefined
      }
    >
      <View style={{ marginTop: 6 }}>
        <FundHero
          who={{
            mark: <FundDisc fund={fund} />,
            name: fund.name,
            sub: [t(`funds.types.${fund.type}`), fund.isDefault ? t('funds.defaultFund') : null]
              .filter(Boolean)
              .join(' · '),
            hint: t('funds.info'),
            onPress: () => open('/funds/info'),
          }}
          label={t('funds.balance')}
          count={parts ? count(held.length) : null}
          amount={balanceOf(fund)}
          currency={currency}
          hidden={hidden}
          more={accountParts(held, t('funds.heldIn'), currency)}
        >
          <Progress fund={fund} currency={currency} hidden={hidden} detail onCard />
        </FundHero>
      </View>
      {archived ? (
        <Notice text={t('funds.archivedNotice')} />
      ) : (
        <View style={{ flexDirection: 'row', marginTop: 18, marginBottom: 6 }}>
          <Shortcut
            icon="plus"
            tint="mint"
            label={t('funds.addMoney')}
            onPress={() => setSheet('add')}
          />
          <Shortcut
            icon="outgoing"
            tint="gold"
            label={t('funds.spend')}
            onPress={() => begin('spend')}
          />
          <Shortcut
            icon="swap"
            tint="sky"
            label={t('funds.move')}
            onPress={() => setSheet('move')}
          />
        </View>
      )}
      {spent?.cashFlow.totalExpense ? (
        <>
          <SectionLine
            title={
              month?.cashFlow.totalExpense
                ? t('funds.spentIn', { month: monthName })
                : t('funds.spentSoFar')
            }
            link={t('funds.seeAll')}
            linkIcon="next"
            onLink={() => open('/funds/spending')}
          />
          <CategoryBars report={spent} currency={currency} max={2} />
        </>
      ) : null}
      {items?.length ? (
        <>
          <SectionLine
            title={t('funds.recent')}
            link={t('funds.seeAll')}
            linkIcon="next"
            onLink={() => open('/funds/statement')}
          />
          <TransactionThread
            items={items.slice(0, 3)}
            hidden={hidden}
            look={fundLook(t)}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : items ? (
        <EmptyState
          art="sprout"
          title={t('funds.noEntriesTitle')}
          text={t('funds.noEntriesText')}
        />
      ) : null}

      <BottomSheet visible={sheet === 'options'} onClose={() => setSheet(null)} title={fund.name}>
        <PersonOption
          first
          icon="list"
          tint="sky"
          label={t('funds.info')}
          desc={t('funds.infoDesc')}
          onPress={() => open('/funds/info')}
        />
        <PersonOption
          icon="edit"
          tint="mint"
          label={t('funds.edit')}
          desc={t('funds.editDesc')}
          onPress={() => open('/funds/form')}
        />
        <PersonOption
          icon="grow"
          tint="gold"
          label={t(goalOf(fund) ? 'funds.editTarget' : 'funds.setTargetTitle')}
          desc={t('funds.targetDesc')}
          onPress={() => open('/funds/target')}
        />
        {!fund.isDefault && (
          <PersonOption
            icon="star"
            tint="lilac"
            label={t('accounts.makeDefault')}
            desc={t('funds.defaultDesc')}
            onPress={() => leave(() => setAsk('default'))}
          />
        )}
        <PersonOption
          icon="ledger"
          tint="mint"
          label={t('funds.viewStatement')}
          desc={t('funds.viewStatementDesc')}
          onPress={() => open('/funds/statement')}
        />
        <PersonOption
          icon="archive"
          tint="stone"
          label={t('funds.archive')}
          desc={t('funds.archiveDesc')}
          onPress={() => tryRemove('archive')}
        />
        <PersonOption
          icon="bin"
          tint="rose"
          danger
          label={t('funds.delete')}
          locked={!!keep}
          desc={keep ?? t('funds.deleteDesc')}
          onPress={() => tryRemove('delete')}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'add'}
        onClose={() => setSheet(null)}
        title={t('funds.addMoney')}
      >
        <PersonOption
          first
          icon="coin"
          tint="gold"
          label={t('funds.allocateExisting')}
          desc={t('funds.allocateExistingDesc')}
          onPress={() => begin('allocate')}
        />
        <PersonOption
          icon="incoming"
          tint="mint"
          label={t('funds.moves.deposit.title')}
          desc={t('funds.depositDesc')}
          onPress={() => begin('deposit')}
        />
        <PersonOption
          icon="swap"
          tint="sky"
          label={t('funds.moveFromOther')}
          desc={t('funds.moveFromOtherDesc')}
          onPress={() => withOther(() => setSheet('pull'))}
        />
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'move'}
        onClose={() => setSheet(null)}
        title={t('funds.moveMoney')}
      >
        <PersonOption
          first
          icon="swap"
          tint="sky"
          label={t('funds.moveToOther')}
          desc={t('funds.moveToOtherDesc')}
          onPress={() => withOther(() => begin('transfer'))}
        />
        <PersonOption
          icon="wallet"
          tint="mint"
          label={t('funds.moves.shift.title')}
          desc={t('funds.shiftDesc')}
          onPress={() => begin('shift')}
        />
        <PersonOption
          icon="open"
          tint="gold"
          label={t('funds.moves.release.title')}
          desc={t('funds.releaseDesc')}
          onPress={() => begin('release')}
        />
      </BottomSheet>

      <PickerSheet<Fund>
        visible={sheet === 'replace' || sheet === 'pull'}
        onClose={() => setSheet(null)}
        title={t(sheet === 'pull' ? 'funds.fromFund' : 'funds.newDefault')}
        items={sheet === 'pull' ? others.filter((f) => balanceOf(f) > 0) : others}
        keyOf={(f) => f.id}
        labelOf={(f) => f.name}
        subtitleOf={(f) => t(`funds.types.${f.type}`)}
        amountOf={(f) => money(balanceOf(f))}
        leadingOf={(f) => <FundMark fund={f} size={40} />}
        onPick={async (f) => {
          if (sheet === 'pull')
            return leave(() =>
              router.push({
                pathname: '/funds/move',
                params: { id: f.id, kind: 'transfer', to: id, home: id },
              }),
            );
          const r = await submit(() => api.post('/funds/{id}/default', { params: { id: f.id } }), {
            quiet: true,
          });
          if (!r.ok) return;
          await reload();
          tryRemove(removing, { ...fund, isDefault: false });
        }}
      />

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
