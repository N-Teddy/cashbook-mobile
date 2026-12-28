import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useCallback, useState } from 'react';
import { View } from 'react-native';
import { type Account, type ApiResult, api, type PageMeta, type Transaction } from '@/api';
import { BottomSheet, Button, EmptyState, ListOutline, Notice } from '@/components/ui';
import { blockedReason, entryType, useAccount, useAccounts } from '@/features/accounts';
import { BalanceHero } from '@/features/accounts/hero';
import { AccountPicker } from '@/features/accounts/ui';
import { fundParts, useFundShares } from '@/features/funds';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, Shortcut, TransactionThread } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { errorCode, report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

type Ask = 'default' | 'archive' | 'delete' | 'used' | 'remaining' | 'restore';

/** Account (design aDetail / aMenu / aReplace and its confirmations). */
export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { account, reload } = useAccount(id, true);
  const { accounts } = useAccounts();
  const { funds, shares } = useFundShares();
  const record = (kind: 'income' | 'expense') =>
    router.push({ pathname: '/transactions/record', params: { kind, accountId: id } });
  const [recent, setRecent] = useState<{ data: Transaction[]; total: number }>();
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [replacing, setReplacing] = useState(false);
  // The account "Make default" is about: this one, or the one picked to take its place.
  const [next, setNext] = useState<Account>();
  const { submit, busy } = useSubmit();

  useFocusEffect(
    useCallback(() => {
      api
        .get('/accounts/{id}/statement', { params: { id }, query: { limit: 3 } })
        .then((r) =>
          setRecent({
            data: r.data,
            total: (r.meta as PageMeta | undefined)?.totalItems ?? r.data.length,
          }),
        )
        .catch(report);
    }, [id]),
  );

  if (!account)
    return (
      <Desk title={t('accounts.detailTitle')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const archived = !!account.archivedAt;
  const balance = Number(account.currentBalance ?? 0);
  const chosen = next ?? account;
  const fromMenu = (go: () => void) => {
    setMenu(false);
    go();
  };
  const open = (
    pathname: '/accounts/info' | '/accounts/statement' | '/accounts/reconcile' | '/accounts/form',
  ) => fromMenu(() => router.push({ pathname, params: { id } }));

  // Ask only what the API would allow: an account must be empty to be archived or deleted.
  const tryRemove = (want: 'archive' | 'delete') =>
    fromMenu(() => setAsk(blockedReason(account) === 'balance' ? 'remaining' : want));

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: () => void) => {
    const r = await submit(call, {
      inline: ['ERR_ACCOUNT_HAS_TRANSACTIONS'],
    });
    if (!r.ok) {
      if (errorCode(r.error) === 'ERR_ACCOUNT_HAS_TRANSACTIONS') setAsk('used');
      return;
    }
    setAsk(null);
    after();
  };

  const confirms: Record<
    Ask,
    Omit<ComponentProps<typeof PersonConfirm>, 'visible' | 'onClose' | 'busy'>
  > = {
    default: {
      icon: 'star',
      tint: 'gold',
      title: t('accounts.confirm.defaultTitle'),
      text: t('accounts.confirm.defaultText', { name: chosen.name }),
      action: t('accounts.makeDefault'),
      onConfirm: () =>
        run(() => api.post('/accounts/{id}/default', { params: { id: chosen.id } }), reload),
    },
    archive: {
      icon: 'archive',
      tint: 'gold',
      title: t('accounts.confirm.archiveTitle', { name: account.name }),
      text: t('accounts.confirm.archiveText'),
      action: t('accounts.archive'),
      onConfirm: () =>
        run(
          () => api.post('/accounts/{id}/archive', { params: { id } }),
          () => router.replace('/accounts/archived'),
        ),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      title: t('accounts.confirm.deleteTitle', { name: account.name }),
      text: t('accounts.confirm.deleteText'),
      action: t('accounts.delete'),
      danger: true,
      onConfirm: () =>
        run(
          () => api.delete('/accounts/{id}', { params: { id } }),
          () => router.back(),
        ),
    },
    used: {
      icon: 'archive',
      tint: 'gold',
      title: t('accounts.confirm.usedTitle'),
      text: t('accounts.confirm.usedText'),
      action: t('accounts.confirm.usedAction'),
      onConfirm: () => setAsk(archived ? null : 'archive'),
    },
    remaining: {
      icon: 'wallet',
      tint: 'gold',
      title: t('accounts.confirm.remainingTitle'),
      text: t(
        balance > 0 ? 'accounts.confirm.remainingText' : 'accounts.confirm.remainingNegative',
        { name: account.name, amount: formatMoney(balance, account.currency, lang) },
      ),
      action: balance > 0 ? t('accounts.confirm.remainingAction') : t('accounts.reconcile'),
      onConfirm: () => {
        setAsk(null);
        if (balance > 0)
          router.push({
            pathname: '/accounts/transfer',
            params: { from: id, amount: String(balance) },
          });
        else router.push({ pathname: '/accounts/reconcile', params: { id } });
      },
    },
    restore: {
      icon: 'archive',
      tint: 'gold',
      title: t('accounts.confirm.restoreTitle', { name: account.name }),
      text: t('accounts.confirm.restoreText'),
      action: t('accounts.restore'),
      onConfirm: () => run(() => api.post('/accounts/{id}/unarchive', { params: { id } }), reload),
    },
  };

  return (
    <Desk
      title={t('accounts.detailTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('accounts.openMenu')} onPress={() => setMenu(true)} />
      }
      float
      footer={
        archived ? (
          <Button label={t('accounts.restore')} onPress={() => setAsk('restore')} />
        ) : undefined
      }
    >
      <View style={{ marginTop: 8 }}>
        <BalanceHero
          single
          accounts={[account]}
          currency={account.currency}
          parts={shares ? fundParts(funds ?? [], (f) => shares[f.id]?.[id] ?? 0) : []}
          hidden={hidden}
        />
      </View>
      {archived ? (
        <Notice text={t('accounts.archivedNotice')} />
      ) : (
        <View style={{ flexDirection: 'row', marginTop: 20, marginBottom: 6 }}>
          <Shortcut
            size={54}
            icon="incoming"
            tint="mint"
            label={t('accounts.income')}
            onPress={() => record('income')}
          />
          <Shortcut
            size={54}
            icon="outgoing"
            tint="rose"
            label={t('accounts.expense')}
            onPress={() => record('expense')}
          />
          <Shortcut
            size={54}
            icon="swap"
            tint="sky"
            label={t('accounts.transfer')}
            onPress={() => router.push({ pathname: '/accounts/transfer', params: { from: id } })}
          />
        </View>
      )}
      {recent?.data.length ? (
        <>
          <SectionLine
            title={t('accounts.recent')}
            link={t('accounts.history')}
            linkIcon="next"
            onLink={() => router.push({ pathname: '/accounts/statement', params: { id } })}
          />
          <TransactionThread
            items={recent.data}
            hidden={hidden}
            via={(tx) => entryType(tx, t)}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : recent ? (
        <EmptyState art="slip" title={t('tx.emptyTitle')} text={t('accounts.noEntriesText')} />
      ) : null}

      <BottomSheet visible={menu} onClose={() => setMenu(false)} title={account.name}>
        <PersonOption
          first
          icon="card"
          tint="sky"
          label={t('accounts.info')}
          desc={t('accounts.infoDesc')}
          onPress={() => open('/accounts/info')}
        />
        <PersonOption
          icon="ledger"
          tint="mint"
          label={t('accounts.statement')}
          desc={t('accounts.statementDesc')}
          onPress={() => open('/accounts/statement')}
        />
        {archived ? (
          <PersonOption
            icon="archive"
            tint="gold"
            label={t('accounts.restore')}
            desc={t('accounts.restoreDesc')}
            onPress={() => fromMenu(() => setAsk('restore'))}
          />
        ) : (
          <>
            <PersonOption
              icon="edit"
              tint="lilac"
              label={t('accounts.edit')}
              desc={t('accounts.editDesc')}
              onPress={() => open('/accounts/form')}
            />
            <PersonOption
              icon="star"
              tint="gold"
              label={t(account.isDefault ? 'accounts.changeDefault' : 'accounts.makeDefault')}
              desc={t('accounts.defaultDesc')}
              onPress={() =>
                fromMenu(() => {
                  setNext(undefined);
                  if (account.isDefault) setReplacing(true);
                  else setAsk('default');
                })
              }
            />
            <PersonOption
              icon="swap"
              tint="sky"
              label={t('accounts.reconcile')}
              desc={t('accounts.reconcileDesc')}
              onPress={() => open('/accounts/reconcile')}
            />
            <PersonOption
              icon="archive"
              tint="stone"
              label={t('accounts.archive')}
              locked={account.isDefault}
              desc={t(account.isDefault ? 'accounts.lockedDefault' : 'accounts.archiveDesc')}
              onPress={() => tryRemove('archive')}
            />
          </>
        )}
        <PersonOption
          icon="bin"
          tint="rose"
          danger
          label={t('accounts.delete')}
          locked={!recent || !!recent.total || account.isDefault}
          desc={t(
            recent?.total
              ? archived
                ? 'accounts.lockedKept'
                : 'accounts.lockedUsed'
              : account.isDefault
                ? 'accounts.lockedDefault'
                : 'accounts.deleteDesc',
          )}
          onPress={() => tryRemove('delete')}
        />
        <Button kind="link" label={t('common.cancel')} onPress={() => setMenu(false)} />
      </BottomSheet>

      <AccountPicker
        visible={replacing}
        title={t('accounts.pickDefault')}
        accounts={(accounts ?? []).filter((a) => a.id !== id)}
        onPick={(a) => {
          setReplacing(false);
          setNext(a);
          setAsk('default');
        }}
        onClose={() => setReplacing(false)}
      />
      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
