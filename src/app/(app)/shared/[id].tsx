import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentProps, useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AppText, BottomSheet, Button, EmptyState, ListOutline, Notice } from '@/components/ui';
import { HeroLine } from '@/features/accounts/hero';
import { FundDisc, FundHero } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, Shortcut } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { type EntryKind, isClosed, markOf, membersOf, useSharedFund } from '@/features/shared';
import { Roster, SharedEntries, SharedProgress } from '@/features/shared/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

type Ask = 'close' | 'remaining' | 'archive' | 'restore';

/** Shared fund (design sfDetail / sfFirst / sfArchivedDetail / sfOptions / sfClose / sfArchive / sfRestore). */
export default function SharedFundDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund, reload } = useSharedFund(id, true);
  const { submit, busy } = useSubmit();
  const [options, setOptions] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);

  if (!fund)
    return (
      <Desk title={t('shared.detailTitle')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const currency = profile?.currency ?? '';
  const archived = !!fund.archivedAt;
  const locked = archived || isClosed(fund);
  const members = membersOf(fund);
  const balance = fund.currentBalance;
  const go = (pathname: '/shared/info' | '/shared/people' | '/shared/history', mode?: string) => {
    setOptions(false);
    setAsk(null);
    router.push({ pathname, params: { id, ...(mode ? { mode } : {}) } });
  };
  const start = (kind: EntryKind) =>
    router.push({ pathname: '/shared/entry', params: { id, kind } });
  const run = async (call: () => Promise<unknown>, after: 'back' | 'reload') => {
    const r = await submit(call as never);
    if (!r.ok) return;
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };
  const money = (v: number) => formatMoney(v, currency, lang);

  type Confirm = Omit<ComponentProps<typeof PersonConfirm>, 'visible' | 'onClose' | 'busy'>;
  const confirms: Record<Ask, Confirm> = {
    close: {
      icon: 'lock',
      tint: 'gold',
      title: t('shared.confirm.closeTitle', { name: fund.name }),
      text: t('shared.confirm.closeText'),
      action: t('shared.close'),
      onConfirm: () =>
        run(
          () => api.patch('/shared-funds/{id}', { params: { id }, body: { status: 'closed' } }),
          'reload',
        ),
    },
    remaining: {
      icon: 'lock',
      tint: 'gold',
      title: t('shared.confirm.remainingTitle'),
      text: t('shared.confirm.remainingText', { amount: money(balance) }),
      action: t('shared.backToFund'),
      onConfirm: () => setAsk(null),
      ...(fund.isRefundable
        ? {
            other: {
              label: t('shared.refundTitle'),
              onPress: () => go('/shared/people', 'refund'),
            },
          }
        : {}),
    },
    archive: {
      icon: 'archive',
      tint: 'mint',
      title: t('shared.confirm.archiveTitle', { name: fund.name }),
      text: t('shared.confirm.archiveText'),
      action: t('shared.archive'),
      onConfirm: () =>
        run(() => api.post('/shared-funds/{id}/archive', { params: { id } }), 'back'),
    },
    restore: {
      icon: 'archive',
      tint: 'mint',
      title: t('shared.confirm.restoreTitle', { name: fund.name }),
      text: t('shared.confirm.restoreText'),
      action: t('shared.restore'),
      onConfirm: () =>
        run(() => api.post('/shared-funds/{id}/unarchive', { params: { id } }), 'reload'),
    },
  };

  return (
    <Desk
      title={t(archived ? 'shared.archivedTitle' : 'shared.detailTitle')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('shared.options')} onPress={() => setOptions(true)} />
      }
      float
      footer={
        archived ? (
          <Button label={t('shared.restore')} onPress={() => setAsk('restore')} />
        ) : undefined
      }
    >
      <View style={{ marginTop: 6 }}>
        <FundHero
          who={{
            mark: <FundDisc fund={markOf(fund)} />,
            name: fund.name,
            sub: fund.description || t('shared.sharedFund'),
            hint: t('shared.info'),
            onPress: () => go('/shared/info'),
          }}
          label={t('shared.available')}
          count={t(isClosed(fund) ? 'shared.closed' : 'shared.open')}
          amount={balance}
          currency={currency}
          hidden={hidden}
          more={
            fund.totalCollected > 0
              ? {
                  view: t('shared.viewBalance'),
                  hide: t('shared.hideBalance'),
                  rows: (
                    <>
                      <HeroLine
                        label={t('shared.totals.contribution')}
                        value={money(fund.totalCollected)}
                      />
                      <HeroLine
                        label={t('shared.totals.withdrawal')}
                        value={money(fund.totalWithdrawn)}
                      />
                      <HeroLine
                        label={t('shared.totals.refund')}
                        value={money(fund.totalRefunded)}
                      />
                    </>
                  ),
                }
              : null
          }
        >
          <SharedProgress fund={fund} currency={currency} hidden={hidden} detail light />
        </FundHero>
      </View>
      {locked ? (
        <Notice text={t(archived ? 'shared.archivedNotice' : 'shared.closedNotice')} />
      ) : (
        <View style={{ flexDirection: 'row', marginTop: 18, marginBottom: 4 }}>
          <Shortcut
            icon="plus"
            tint="mint"
            label={t('shared.contribute')}
            onPress={() => start('contribution')}
          />
          <Shortcut
            icon="outgoing"
            tint="gold"
            label={t('shared.withdraw')}
            disabled={!balance || !fund.allowWithdrawals}
            onPress={() => start('withdrawal')}
          />
          <Shortcut
            icon="refund"
            tint="lilac"
            label={t('shared.refund')}
            disabled={!balance || !fund.isRefundable}
            onPress={() => go('/shared/people', 'refund')}
          />
        </View>
      )}
      {members.length ? (
        <>
          <Roster people={members} onPress={() => go('/shared/people')} />
          <SectionLine
            title={t('shared.recent')}
            link={t('shared.seeAll')}
            onLink={() => go('/shared/history')}
          />
          <SharedEntries
            entries={fund.contributions.slice(0, 3)}
            hidden={hidden}
            onPress={(e) => router.push({ pathname: '/shared/item', params: { id, entry: e.id } })}
          />
        </>
      ) : (
        <EmptyState art="pot" title={t('shared.noEntriesTitle')} text={t('shared.noEntriesText')} />
      )}
      <AppText variant="small" center style={{ marginTop: 18 }}>
        {t('shared.separateBook')}
      </AppText>

      <BottomSheet visible={options} onClose={() => setOptions(false)} title={fund.name}>
        <PersonOption
          first
          icon="list"
          tint="sky"
          label={t('shared.info')}
          desc={t('shared.infoDesc')}
          onPress={() => go('/shared/info')}
        />
        {fund.contributions.length ? (
          <>
            <PersonOption
              icon="people"
              tint="mint"
              label={t('shared.contributors')}
              desc={t('shared.contributorsDesc')}
              onPress={() => go('/shared/people')}
            />
            <PersonOption
              icon="ledger"
              tint="lilac"
              label={t('shared.history')}
              desc={t('shared.historyDesc')}
              onPress={() => go('/shared/history')}
            />
          </>
        ) : null}
        {archived ? (
          <PersonOption
            icon="archive"
            tint="mint"
            label={t('shared.restore')}
            desc={t('shared.restoreDesc')}
            onPress={() => {
              setOptions(false);
              setAsk('restore');
            }}
          />
        ) : (
          <>
            {isClosed(fund) ? null : (
              <PersonOption
                icon="lock"
                tint="gold"
                label={t('shared.close')}
                desc={t('shared.closeDesc')}
                onPress={() => {
                  setOptions(false);
                  setAsk(balance > 0 ? 'remaining' : 'close');
                }}
              />
            )}
            <PersonOption
              icon="archive"
              tint="stone"
              label={t('shared.archive')}
              desc={t('shared.archiveDesc')}
              onPress={() => {
                setOptions(false);
                setAsk('archive');
              }}
            />
          </>
        )}
      </BottomSheet>

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
