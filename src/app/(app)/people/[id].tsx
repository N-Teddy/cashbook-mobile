import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { type ApiResult, api, type PageMeta, type Transaction } from '@/api';
import { StageArt } from '@/art';
import type { IconName } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListOutline } from '@/components/ui';
import type { Tint } from '@/features/home';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine, TransactionThread } from '@/features/home/ui';
import { directionOf, type Kind, kindsFor, usePerson } from '@/features/people';
import {
  DIRECTION_KEY,
  KIND_LOOK,
  PayButton,
  PersonAvatar,
  PersonConfirm,
  PersonOption,
  personLook,
  Summary,
} from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

type Ask = 'archive' | 'restore' | 'delete' | 'debt';
type Confirm = {
  icon: IconName;
  tint: Tint;
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  danger?: boolean;
};

/** Person (design pOwed / pOwing / pSettled / pRead, pMenu, pActions and the confirmations). */
export default function PersonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { person, reload } = usePerson(id, true);
  const [recent, setRecent] = useState<{ data: Transaction[]; total: number }>();
  const [sheet, setSheet] = useState<'menu' | 'actions' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const { submit, busy } = useSubmit();

  useFocusEffect(
    useCallback(() => {
      api
        .get('/people/{id}/transactions', { params: { id }, query: { limit: 3 } })
        .then((r) =>
          setRecent({
            data: r.data,
            total: (r.meta as PageMeta | undefined)?.totalItems ?? r.data.length,
          }),
        )
        .catch(report);
    }, [id]),
  );

  if (!person)
    return (
      <Desk title={t('people.person')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const archived = !!person.archivedAt;
  const net = person.netBalance ?? 0;
  const dir = directionOf(net);
  const first = person.name.split(' ')[0];
  const used = (person.transactionCount ?? 0) > 0 || !!recent?.total;
  const money = (v: number) => formatMoney(Math.abs(v), profile?.currency ?? '', lang, { hidden });
  const record = (kind: Kind) => {
    setSheet(null);
    router.push({ pathname: '/people/record', params: { id, kind } });
  };
  const fromMenu = (go: () => void) => {
    setSheet(null);
    go();
  };
  const history = () => router.push({ pathname: '/people/history', params: { id } });

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    if (!(await submit(call)).ok) return;
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };

  const confirms: Record<Ask, Confirm> = {
    archive: {
      icon: 'archive',
      tint: 'gold',
      title: t('people.confirm.archiveTitle', { name: first }),
      text: t('people.confirm.archiveText'),
      action: t('people.archive'),
      onConfirm: () => run(() => api.post('/people/{id}/archive', { params: { id } }), 'back'),
    },
    restore: {
      icon: 'archive',
      tint: 'mint',
      title: t('people.confirm.restoreTitle', { name: first }),
      text: t('people.confirm.restoreText'),
      action: t('people.restore'),
      onConfirm: () => run(() => api.post('/people/{id}/unarchive', { params: { id } }), 'reload'),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      title: t('people.confirm.deleteTitle', { name: first }),
      text: t('people.confirm.deleteText'),
      action: t('people.delete'),
      danger: true,
      onConfirm: () => run(() => api.delete('/people/{id}', { params: { id } }), 'back'),
    },
    debt: {
      icon: 'lock',
      tint: 'gold',
      title: t('people.confirm.debtTitle'),
      text: t('people.confirm.debtText', {
        balance: `${t(DIRECTION_KEY[dir])} · ${money(net)}`,
      }),
      action: t('people.confirm.debtAction'),
      onConfirm: () => {
        setAsk(null);
        setSheet('actions');
      },
    },
  };

  const label = archived
    ? t('people.archivedLabel')
    : dir === 'owed'
      ? t('people.owesYouName', { name: first })
      : dir === 'owing'
        ? t('people.youOweName', { name: first })
        : t('people.allSettledShort');

  return (
    <Desk
      title={t('people.person')}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('people.moreOptions')} onPress={() => setSheet('menu')} />
      }
      float
      footer={
        archived ? (
          <Button label={t('people.restore')} onPress={() => setAsk('restore')} />
        ) : (
          <Button
            label={t('people.recordTransaction')}
            icon="plus"
            onPress={() => setSheet('actions')}
          />
        )
      }
    >
      <View style={{ alignItems: 'center' }}>
        <StageArt size={92}>
          <PersonAvatar person={person} size={92} />
        </StageArt>
        <AppText variant="title" center style={{ fontSize: 25, letterSpacing: -1 }}>
          {person.name}
        </AppText>
        <AppText variant="small" center style={{ fontSize: 13.5, marginTop: 6, marginBottom: 18 }}>
          {[person.relationship, person.phone].filter(Boolean).join(' · ')}
        </AppText>
      </View>
      {archived || used ? (
        <Summary
          warm={net < 0}
          label={label}
          amount={net ? money(net) : undefined}
          currency={profile?.currency ?? ''}
        >
          {!net ? (
            <AppText variant="small" style={{ color: '#174936', marginTop: 6 }}>
              {t('people.noOutstanding')}
            </AppText>
          ) : null}
          {archived ? (
            <AppText variant="small" style={{ color: '#174936', marginTop: 6 }}>
              {t('people.restoreToChange')}
            </AppText>
          ) : net ? (
            <PayButton
              icon="swap"
              label={t(net > 0 ? 'people.recordRepayment' : 'people.recordPayment')}
              onPress={() => record('repay')}
            />
          ) : null}
        </Summary>
      ) : null}
      {recent?.total ? (
        <>
          <SectionLine title={t('people.recent')} link={t('people.viewHistory')} onLink={history} />
          <TransactionThread
            items={recent.data}
            hidden={hidden}
            look={personLook(t)}
            onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        </>
      ) : recent ? (
        <EmptyState
          art="gift"
          title={t('people.noEntriesTitle')}
          text={t('people.noEntriesText')}
        />
      ) : null}

      <BottomSheet visible={sheet === 'menu'} onClose={() => setSheet(null)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {t('people.manage', { name: first })}
        </AppText>
        {recent?.total ? (
          <PersonOption
            first
            icon="clock"
            tint="sky"
            label={t('people.viewHistory')}
            desc={t('people.historyDesc')}
            onPress={() => fromMenu(history)}
          />
        ) : null}
        {archived ? (
          <PersonOption
            first={!recent?.total}
            icon="archive"
            tint="mint"
            label={t('people.restore')}
            desc={t('people.restoreDesc')}
            onPress={() => fromMenu(() => setAsk('restore'))}
          />
        ) : (
          <>
            <PersonOption
              first={!recent?.total}
              icon="edit"
              tint="mint"
              label={t('people.edit')}
              desc={t('people.editDesc')}
              onPress={() =>
                fromMenu(() => router.push({ pathname: '/people/form', params: { id } }))
              }
            />
            <PersonOption
              icon="archive"
              tint="gold"
              label={t('people.archive')}
              desc={t('people.archiveDesc')}
              // The API archives only settled people.
              onPress={() => fromMenu(() => setAsk(net ? 'debt' : 'archive'))}
            />
          </>
        )}
        <PersonOption
          icon="bin"
          tint="rose"
          danger
          locked={used}
          label={t('people.delete')}
          desc={t(
            !used
              ? 'people.deleteDesc'
              : archived
                ? 'people.deleteLockedArchived'
                : 'people.deleteLocked',
          )}
          onPress={() => fromMenu(() => setAsk('delete'))}
        />
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setSheet(null)} />
        </View>
      </BottomSheet>

      <BottomSheet visible={sheet === 'actions'} onClose={() => setSheet(null)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {t('people.recordWith', { name: first })}
        </AppText>
        {kindsFor(net).map((k, i) => (
          <PersonOption
            key={k}
            first={i === 0}
            icon={KIND_LOOK[k].icon}
            tint={KIND_LOOK[k].tint}
            label={t(`people.kinds.${k}`)}
            desc={t(`people.kindDesc.${k}`)}
            onPress={() => record(k)}
          />
        ))}
      </BottomSheet>

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
    </Desk>
  );
}
