import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type ApiResult, api, type LabelShare, type Tag, type TransactionSummary } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, Notice } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { MoneyCard, onCard } from '@/features/accounts/ui';
import type { Tint } from '@/features/home';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { RoundButton, SectionLine } from '@/features/home/ui';
import {
  isActive,
  isCategory,
  isDefault,
  kindOf,
  monthRange,
  pathOf,
  setState,
  statusOf,
  useLabels,
  uses,
} from '@/features/labels';
import { TagEditor } from '@/features/labels/editor';
import { LabelMark } from '@/features/labels/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { type TxQuery, useTransactions } from '@/features/transactions';
import { EntryRows } from '@/features/transactions/ui';
import { errorCode, report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

type Ask = 'archive' | 'restore' | 'delete' | 'used' | 'hide';
type Confirm = {
  icon: IconName;
  tint: Tint;
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  danger?: boolean;
};
/** Months back from today, or every entry. */
type Period = 0 | 1 | 2 | 'all';
const PERIODS: Period[] = [0, 1, 2, 'all'];

/**
 * One category or tag (design organize.js detail(), menu() and confirm()): what it is, what came
 * in and went out under it in a period, its last entries, and its full history.
 */
export default function LabelDetail() {
  const params = useLocalSearchParams<{ slug: string; kind?: string }>();
  const kind = kindOf(params.kind);
  const slug = params.slug;
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { items, reload } = useLabels(kind);
  const { submit, busy } = useSubmit();
  const [period, setPeriod] = useState<Period>(0);
  const [history, setHistory] = useState(false);
  const [sheet, setSheet] = useState<'menu' | 'period' | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [editing, setEditing] = useState(false);
  const [summary, setSummary] = useState<TransactionSummary>();
  const [copies, setCopies] = useState<LabelShare[]>([]);
  const leaveHistory = useCallback(() => setHistory(false), []);
  useStepBack(history, leaveHistory);

  const query = useMemo<TxQuery>(() => {
    const range = period === 'all' ? null : monthRange(period);
    return {
      ...(kind === 'category' ? { categorySlug: slug } : { tagSlug: slug }),
      ...(range ? { startDate: range.startDate, endDate: range.endDate } : {}),
    };
  }, [kind, slug, period]);
  const entries = useTransactions(query);
  const item = items?.find((x) => x.slug === slug);
  const custom = !!item && !isDefault(item);

  useFocusEffect(
    useCallback(() => {
      api
        .get('/transactions/summary', { query })
        .then((r) => setSummary(r.data))
        .catch(report);
    }, [query]),
  );
  useFocusEffect(
    useCallback(() => {
      if (!custom) return;
      api
        .get(`${pathOf(kind)}/{slug}/shares`, { params: { slug } })
        .then((r) => setCopies(r.data))
        .catch(report);
    }, [custom, kind, slug]),
  );

  if (!item)
    return (
      <Desk title={t(`labels.${kind}.one`)} onBack={() => router.back()}>
        {null}
      </Desk>
    );

  const active = isActive(item);
  const used = uses(item) > 0;
  const name = item.name;
  const shownName = kind === 'tag' ? `#${name}` : name;
  const status = [
    t(`labels.status.${statusOf(item)}`),
    isCategory(item) ? t(`labels.purpose.${item.purpose}`) : null,
  ]
    .filter(Boolean)
    .join(' · ');
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
  const periodLabel = (p: Period) =>
    p === 'all' ? t('labels.allTime') : formatDate(monthRange(p).first, lang, 'month');
  const fromMenu = (go: () => void) => {
    setSheet(null);
    go();
  };
  const copyTo = (view?: 'history') =>
    router.push({ pathname: '/labels/copy', params: { slug, kind, ...(view ? { view } : {}) } });

  const run = async <T,>(call: () => Promise<ApiResult<T>>, after: 'back' | 'reload') => {
    const inUse = ['ERR_CATEGORY_IN_USE', 'ERR_TAG_IN_USE'];
    const r = await submit(call, { inline: inUse });
    if (!r.ok) {
      if (inUse.includes(errorCode(r.error) ?? '')) setAsk('used');
      return;
    }
    setAsk(null);
    if (after === 'back') router.back();
    else reload();
  };
  const show = () => run(() => setState(kind, slug, 'unhide'), 'reload');

  const confirms: Record<Ask, Confirm> = {
    archive: {
      icon: 'archive',
      tint: 'gold',
      title: t('labels.confirm.archiveTitle', { name }),
      text: t('labels.confirm.archiveText'),
      action: t(`labels.${kind}.archive`),
      onConfirm: () => run(() => setState(kind, slug, 'archive'), 'back'),
    },
    restore: {
      icon: 'archive',
      tint: 'gold',
      title: t('labels.confirm.restoreTitle', { name }),
      text: t('labels.confirm.restoreText'),
      action: t(`labels.${kind}.restore`),
      onConfirm: () => run(() => setState(kind, slug, 'unarchive'), 'reload'),
    },
    delete: {
      icon: 'bin',
      tint: 'rose',
      title: t('labels.confirm.deleteTitle', { name }),
      text: t(`labels.${kind}.deleteText`),
      action: t(`labels.${kind}.delete`),
      danger: true,
      onConfirm: () =>
        run(() => api.delete(`${pathOf(kind)}/{slug}`, { params: { slug } }), 'back'),
    },
    used: {
      icon: 'ledger',
      tint: 'gold',
      title: t(`labels.${kind}.inUseTitle`),
      text: t('labels.confirm.inUseText', { name }),
      action: item.archivedAt ? t('labels.viewHistory') : t('labels.confirm.archiveInstead'),
      onConfirm: () => {
        if (!item.archivedAt) return setAsk('archive');
        setAsk(null);
        setHistory(true);
      },
    },
    hide: {
      icon: 'hide',
      tint: 'gold',
      title: t('labels.confirm.hideTitle', { name }),
      text: t('labels.confirm.hideText'),
      action: t('labels.hide'),
      onConfirm: () => run(() => setState(kind, slug, 'hide'), 'back'),
    },
  };

  const rows = entries.items ?? [];
  const periodLine = used ? (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 12,
        marginBottom: 8,
      }}
    >
      <AppText variant="small" style={{ fontSize: 13 }}>
        {t(entries.total === 1 ? 'tx.oneEntry' : 'tx.entries', { n: entries.total })}
      </AppText>
      <Pressable
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => setSheet('period')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
      >
        <AppText variant="link" style={{ fontSize: 13, color: colors.link }}>
          {periodLabel(period)}
        </AppText>
        <Icon name="down" color={colors.link} size={15} />
      </Pressable>
    </View>
  ) : null;
  const list = (shown: typeof rows) =>
    !entries.items ? null : shown.length ? (
      <EntryRows
        items={shown}
        hidden={hidden}
        onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
      />
    ) : used ? (
      <EmptyState
        icon="calendar"
        title={t('labels.noEntriesPeriod')}
        text={t('labels.noEntriesPeriodText')}
      />
    ) : (
      <EmptyState
        icon="ledger"
        title={t('labels.noEntries')}
        text={t(`labels.${kind}.noEntriesText`)}
      />
    );

  const sheets = (
    <BottomSheet visible={sheet === 'period'} onClose={() => setSheet(null)}>
      <AppText variant="heading" style={{ fontSize: 23, marginBottom: 2 }}>
        {t('labels.choosePeriod')}
      </AppText>
      {PERIODS.map((p) => (
        <ListRow
          key={p}
          title={periodLabel(p)}
          trailing={p === period ? <Icon name="check" color={colors.credit} size={20} /> : <View />}
          onPress={() => {
            setPeriod(p);
            setSheet(null);
          }}
        />
      ))}
    </BottomSheet>
  );

  if (history)
    return (
      <Desk title={t('labels.history')} onBack={leaveHistory}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 }}>
          <LabelMark item={item} size={50} iconSize={23} />
          <View style={{ flex: 1 }}>
            <AppText
              variant="title"
              numberOfLines={1}
              style={{ fontSize: 19, letterSpacing: -0.6 }}
            >
              {shownName}
            </AppText>
            <AppText variant="small" style={{ fontSize: 13, marginTop: 4 }}>
              {status}
            </AppText>
          </View>
        </View>
        {periodLine}
        {list(rows)}
        {entries.hasMore ? (
          <View style={{ marginTop: 12 }}>
            <Button
              kind="secondary"
              label={t('accounts.loadMore')}
              loading={entries.loading}
              onPress={entries.more}
            />
          </View>
        ) : null}
        {sheets}
      </Desk>
    );

  // A column is left out when the category is for the other direction and nothing landed there.
  const purpose = isCategory(item) ? item.purpose : 'both';
  const columns = summary
    ? [
        purpose === 'expense' && !summary.income
          ? null
          : { label: t('labels.income'), value: summary.income },
        purpose === 'income' && !summary.expense
          ? null
          : { label: t('labels.expenses'), value: summary.expense },
      ].filter((c) => c !== null)
    : [];

  return (
    <Desk
      title={t(`labels.${kind}.one`)}
      onBack={() => router.back()}
      right={
        <RoundButton icon="more" label={t('labels.moreOptions')} onPress={() => setSheet('menu')} />
      }
      footer={
        active ? undefined : item.hidden ? (
          <Button label={t('labels.show')} loading={busy} onPress={show} />
        ) : (
          <Button label={t(`labels.${kind}.restore`)} onPress={() => setAsk('restore')} />
        )
      }
    >
      <View style={{ alignItems: 'center', paddingTop: 3, paddingBottom: 11 }}>
        <LabelMark item={item} size={79} iconSize={34} />
        <AppText variant="title" center style={{ fontSize: 25, letterSpacing: -1, marginTop: 14 }}>
          {shownName}
        </AppText>
        <AppText variant="small" center style={{ fontSize: 13, marginTop: 6 }}>
          {status}
        </AppText>
      </View>
      {active ? null : (
        <Notice icon={item.hidden ? 'hide' : 'archive'} text={t(`labels.${kind}.hiddenNotice`)} />
      )}
      {periodLine}
      {rows.length && columns.length ? (
        <MoneyCard>
          <View style={{ flexDirection: 'row', marginHorizontal: -20 }}>
            {columns.map((c, i) => (
              <View
                key={c.label}
                style={{
                  flex: 1,
                  paddingHorizontal: 19,
                  borderLeftWidth: i ? 1 : 0,
                  borderColor: '#ffffff42',
                }}
              >
                <AppText style={{ fontSize: 13, fontWeight: '500', color: onCard.soft }}>
                  {c.label}
                </AppText>
                <AppText
                  variant="display"
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    fontSize: columns.length === 1 ? 29 : 22,
                    lineHeight: 36,
                    marginTop: 5,
                    color: onCard.strong,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {money(c.value)}
                </AppText>
              </View>
            ))}
          </View>
        </MoneyCard>
      ) : null}
      {used ? (
        <SectionLine
          title={t('labels.recent')}
          link={t('labels.viewHistory')}
          onLink={() => setHistory(true)}
        />
      ) : null}
      {list(rows.slice(0, 3))}

      <BottomSheet visible={sheet === 'menu'} onClose={() => setSheet(null)}>
        <AppText variant="heading" style={{ fontSize: 23, marginBottom: 8 }}>
          {name}
        </AppText>
        {used ? (
          <PersonOption
            first
            icon="clock"
            tint="sky"
            label={t('labels.viewHistory')}
            desc={t('labels.historyDesc')}
            onPress={() => fromMenu(() => setHistory(true))}
          />
        ) : null}
        {!custom ? (
          <PersonOption
            first={!used}
            icon={item.hidden ? 'eye' : 'hide'}
            tint="gold"
            label={t(item.hidden ? 'labels.show' : 'labels.hide')}
            desc={t('labels.hideDesc')}
            onPress={() => fromMenu(item.hidden ? show : () => setAsk('hide'))}
          />
        ) : (
          <>
            {item.archivedAt ? (
              <PersonOption
                first={!used}
                icon="archive"
                tint="mint"
                label={t(`labels.${kind}.restore`)}
                desc={t('labels.restoreDesc')}
                onPress={() => fromMenu(() => setAsk('restore'))}
              />
            ) : (
              <>
                <PersonOption
                  first={!used}
                  icon="edit"
                  tint="mint"
                  label={t(`labels.${kind}.edit`)}
                  desc={t(`labels.${kind}.editDesc`)}
                  onPress={() =>
                    fromMenu(() =>
                      kind === 'category'
                        ? router.push({ pathname: '/labels/category', params: { slug } })
                        : setEditing(true),
                    )
                  }
                />
                <PersonOption
                  icon="repeatCopy"
                  tint="lilac"
                  label={t('labels.copy')}
                  desc={t('labels.copyDesc')}
                  onPress={() => fromMenu(() => copyTo())}
                />
                <PersonOption
                  icon="archive"
                  tint="gold"
                  label={t(`labels.${kind}.archive`)}
                  desc={t('labels.archiveDesc')}
                  onPress={() => fromMenu(() => setAsk('archive'))}
                />
              </>
            )}
            {copies.length ? (
              <PersonOption
                icon="people"
                tint="sky"
                label={t('labels.copyHistory')}
                desc={t('labels.copyHistoryDesc')}
                onPress={() => fromMenu(() => copyTo('history'))}
              />
            ) : null}
            <PersonOption
              icon="bin"
              tint="rose"
              danger
              label={t(`labels.${kind}.delete`)}
              desc={t('labels.deleteDesc')}
              onPress={() => fromMenu(() => setAsk(used ? 'used' : 'delete'))}
            />
          </>
        )}
        <View style={{ marginTop: 14 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setSheet(null)} />
        </View>
      </BottomSheet>
      {sheets}

      {ask && <PersonConfirm visible onClose={() => setAsk(null)} busy={busy} {...confirms[ask]} />}
      {editing ? (
        <TagEditor
          tag={item as Tag}
          tags={(items ?? []) as Tag[]}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            reload();
          }}
          onExisting={(x) => {
            setEditing(false);
            router.replace({ pathname: '/labels/[slug]', params: { slug: x.slug, kind } });
          }}
        />
      ) : null}
    </Desk>
  );
}
