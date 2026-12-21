import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type ApiResult, api, type PageMeta, type Transaction } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, Notice, sink } from '@/components/ui';
import { blockedReason, useAccount } from '@/features/accounts';
import {
  type ConfirmProps,
  ConfirmSheet,
  DefaultBadge,
  Identity,
  MoneyCard,
  onCard,
  SheetOption,
} from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel, RoundButton, SectionLine, Shortcut, TransactionDays } from '@/features/home/ui';
import { errorCode, report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

type Ask = 'default' | 'archive' | 'delete' | 'used' | 'remaining' | 'restore';

/** Account (design aDetail / aMenu and its confirmations). */
export default function AccountDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { account, reload } = useAccount(id);
  const record = (kind: 'income' | 'expense') =>
    router.push({ pathname: '/transactions/record', params: { kind, accountId: id } });
  const [recent, setRecent] = useState<{ data: Transaction[]; total: number }>();
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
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
        {null}
      </Desk>
    );

  const archived = !!account.archivedAt;
  const balance = Number(account.currentBalance ?? 0);
  const money = (v: number) => formatMoney(v, account.currency, lang, { hidden });
  const fromMenu = (go: () => void) => {
    setMenu(false);
    go();
  };
  const open = (pathname: '/accounts/info' | '/accounts/statement' | '/accounts/reconcile') =>
    fromMenu(() => router.push({ pathname, params: { id } }));

  // Ask only what the API would allow: an account must be empty, and history means archive.
  const tryRemove = (want: 'archive' | 'delete') =>
    fromMenu(() => {
      if (blockedReason(account) === 'balance') setAsk('remaining');
      else if (want === 'delete' && recent?.total) setAsk('used');
      else setAsk(want);
    });

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    const r = await submit(call, {
      inline: ['ERR_ACCOUNT_HAS_TRANSACTIONS'],
    });
    if (!r.ok) {
      if (errorCode(r.error) === 'ERR_ACCOUNT_HAS_TRANSACTIONS') setAsk('used');
      return;
    }
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };

  const confirms: Record<Ask, Omit<ConfirmProps, 'visible' | 'onClose' | 'busy'>> = {
    default: {
      title: t('accounts.confirm.defaultTitle', { name: account.name }),
      text: t('accounts.confirm.defaultText'),
      action: t('accounts.makeDefault'),
      onConfirm: () => run(() => api.post('/accounts/{id}/default', { params: { id } }), 'reload'),
    },
    archive: {
      title: t('accounts.confirm.archiveTitle', { name: account.name }),
      text: t('accounts.confirm.archiveText'),
      action: t('accounts.confirm.archiveAction'),
      onConfirm: () => run(() => api.post('/accounts/{id}/archive', { params: { id } }), 'back'),
    },
    delete: {
      title: t('accounts.confirm.deleteTitle', { name: account.name }),
      text: t('accounts.confirm.deleteText'),
      action: t('accounts.delete'),
      danger: true,
      onConfirm: () => run(() => api.delete('/accounts/{id}', { params: { id } }), 'back'),
    },
    used: {
      title: t('accounts.confirm.usedTitle'),
      text: t('accounts.confirm.usedText'),
      action: t('accounts.confirm.usedAction'),
      onConfirm: () => setAsk('archive'),
    },
    remaining: {
      title: t('accounts.confirm.remainingTitle'),
      text: t('accounts.confirm.remainingText', { name: account.name, amount: money(balance) }),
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
      title: t('accounts.confirm.restoreTitle', { name: account.name }),
      text: t('accounts.confirm.restoreText'),
      action: t('accounts.confirm.restoreAction'),
      onConfirm: () =>
        run(() => api.post('/accounts/{id}/unarchive', { params: { id } }), 'reload'),
    },
  };

  return (
    <Desk
      title={t('accounts.detailTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('accounts.openMenu')} onPress={() => setMenu(true)} />
      }
      footer={
        archived ? (
          <Button label={t('accounts.restore')} icon="restore" onPress={() => setAsk('restore')} />
        ) : undefined
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityHint={t('accounts.info')}
        onPress={() => router.push({ pathname: '/accounts/info', params: { id } })}
        style={({ pressed }) => ({ marginTop: 10, marginBottom: 14, ...sink(pressed) })}
      >
        <Identity account={account} right={<Icon name="next" color={colors.muted} size={18} />} />
      </Pressable>
      <MoneyCard>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <AppText variant="label" style={{ color: onCard.soft }}>
            {t('accounts.balance')}
          </AppText>
          {account.isDefault ? <DefaultBadge /> : null}
        </View>
        <AppText
          variant="display"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.4}
          style={{ color: onCard.strong, fontSize: 34, lineHeight: 44, marginTop: 8 }}
        >
          {money(balance)}
        </AppText>
      </MoneyCard>
      {archived ? (
        <View style={{ marginTop: 14 }}>
          <Notice text={t('accounts.archivedNotice')} icon="archive" />
        </View>
      ) : (
        <Panel style={{ flexDirection: 'row', marginTop: 14, paddingVertical: 14 }}>
          <Shortcut
            icon="incoming"
            tint="mint"
            label={t('accounts.income')}
            onPress={() => record('income')}
          />
          <Shortcut
            icon="outgoing"
            tint="rose"
            label={t('accounts.expense')}
            onPress={() => record('expense')}
          />
          <Shortcut
            icon="swap"
            tint="sky"
            label={t('accounts.transfer')}
            onPress={() => router.push({ pathname: '/accounts/transfer', params: { from: id } })}
          />
        </Panel>
      )}
      <SectionLine
        title={t('accounts.recent')}
        link={recent?.total ? t('accounts.history') : undefined}
        onLink={() => router.push({ pathname: '/accounts/statement', params: { id } })}
      />
      {recent?.data.length ? (
        <TransactionDays
          items={recent.data}
          hidden={hidden}
          more={recent.total > recent.data.length}
          query={{ accountId: id }}
          onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
        />
      ) : recent ? (
        <EmptyState icon="list" title={t('accounts.noEntries')} />
      ) : null}

      <BottomSheet visible={menu} onClose={() => setMenu(false)} title={account.name}>
        <SheetOption
          icon="info"
          label={t('accounts.info')}
          onPress={() => open('/accounts/info')}
        />
        <SheetOption
          icon="list"
          label={t('accounts.statement')}
          onPress={() => open('/accounts/statement')}
        />
        <SheetOption
          icon="edit"
          label={t('accounts.edit')}
          onPress={() =>
            fromMenu(() => router.push({ pathname: '/accounts/form', params: { id } }))
          }
        />
        {!archived && !account.isDefault && (
          <SheetOption
            icon="star"
            label={t('accounts.makeDefault')}
            onPress={() => fromMenu(() => setAsk('default'))}
          />
        )}
        {!archived && (
          <SheetOption
            icon="scale"
            label={t('accounts.reconcile')}
            onPress={() => open('/accounts/reconcile')}
          />
        )}
        {account.isDefault ? (
          <View style={{ marginTop: 8 }}>
            <Notice text={t('accounts.defaultLocked')} />
          </View>
        ) : (
          <>
            {!archived && (
              <SheetOption
                icon="archive"
                label={t('accounts.archive')}
                onPress={() => tryRemove('archive')}
              />
            )}
            <SheetOption
              icon="bin"
              label={t('accounts.delete')}
              danger
              onPress={() => tryRemove('delete')}
            />
          </>
        )}
      </BottomSheet>

      {ask && <ConfirmSheet visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
