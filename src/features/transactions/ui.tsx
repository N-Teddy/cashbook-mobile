import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button, DashedLine, EmptyState, Title } from '@/components/ui';
import { type Tint, useHomePrefs } from '@/features/home';
import { Amount, Panel, SectionLine, STITCH, Token, TransactionDays } from '@/features/home/ui';
import { mix } from '@/features/labels';
import { HeroPanel, Ring } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import {
  filterNames,
  NO_FILTER,
  setLedgerFilter,
  type TxQuery,
  useLedgerFilter,
  type useTransactions,
} from './index';

/** Centred head of a review, receipt or details screen (design .fReceipt): ringed mark, name, amount. */
export function Receipt({
  icon = 'check',
  tint = 'mint',
  title,
  amount,
  positive,
  note,
  mark,
  art,
  sub,
}: {
  icon?: IconName;
  tint?: Tint;
  /** Shown in place of the token, 68px across (the entry's category, a fund). */
  mark?: ReactNode;
  /** A scene in place of the ringed mark, once the entry is saved. */
  art?: ReactNode;
  title: string;
  /** As formatMoney() writes it, the currency last. */
  amount: string;
  positive?: boolean;
  /** A short line under the amount (for example "Reversed"). */
  note?: string;
  /** A plain grey line under the amount (a template's kind). */
  sub?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 9, paddingTop: art ? 2 : 22, paddingBottom: 24 }}>
      {art ?? (
        <View style={{ marginVertical: 6 }}>
          <Ring color={`${colors.tints[tint].fg}57`} gap={5}>
            {mark ?? <Token icon={icon} tint={tint} size={68} iconSize={30} round />}
          </Ring>
        </View>
      )}
      {title.endsWith('*') ? (
        <Title text={title} center style={{ fontSize: 23, lineHeight: 30, letterSpacing: -0.8 }} />
      ) : (
        <AppText variant="heading" center style={{ fontSize: 22 }}>
          {title}
        </AppText>
      )}
      <Amount
        text={amount}
        currency={amount.slice(amount.lastIndexOf(' ') + 1)}
        size={34}
        unit={17}
        color={positive ? colors.credit : colors.ink}
      />
      {note ? (
        <AppText variant="label" tone="warn">
          {note}
        </AppText>
      ) : null}
      {sub ? <AppText variant="small">{sub}</AppText> : null}
    </View>
  );
}

/** A page of entries by day under their number, with "load more" (design .lgResults). */
export function EntryList({
  list: { items, total, hasMore, loading, failed, more, reload },
  query,
  none,
}: {
  list: ReturnType<typeof useTransactions>;
  query: TxQuery;
  /** Said when nothing matches. */
  none: { title: string; text: string };
}) {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  if (!items)
    return failed ? (
      <EmptyState
        icon="warn"
        title={t('home.loadFailed')}
        action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
      />
    ) : (
      <LoadingDay />
    );
  if (!items.length) return <EmptyState art="lens" {...none} />;
  return (
    <>
      <SectionLine title={t(total === 1 ? 'tx.oneEntry' : 'tx.entries', { n: total })} />
      <TransactionDays
        items={items}
        hidden={hidden}
        more={hasMore}
        query={query}
        trail
        onPress={(tx) => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
      />
      {hasMore ? (
        <Button kind="secondary" label={t('accounts.loadMore')} loading={loading} onPress={more} />
      ) : null}
    </>
  );
}

/** The outline of a day of entries while the first page loads: the list takes its place, nothing jumps. */
function LoadingDay() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const bar = (width: number, height = 11) => (
    <View style={{ width, height, borderRadius: 6, backgroundColor: colors.line }} />
  );
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={t('common.loading')}>
      {/* The room of the "n entries" line (SectionLine). */}
      <View style={{ marginTop: 14, marginBottom: 8, minHeight: 29, justifyContent: 'center' }}>
        {bar(96, 13)}
      </View>
      <Panel style={{ paddingHorizontal: 16, paddingTop: 17, paddingBottom: 5 }}>
        {bar(120)}
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={{ minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 11 }}
          >
            <View
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.line }}
            />
            <View style={{ flex: 1, gap: 8 }}>
              {bar(130)}
              {bar(84, 9)}
            </View>
            {bar(62)}
          </View>
        ))}
      </Panel>
    </View>
  );
}

/** What a list is narrowed by, opening the filter page (design .txFilter). `list`: whose filter. */
export function FilterPill({ list }: { list?: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const names = filterNames(
    useLedgerFilter(list),
    t('labels.filter.uncategorized'),
    t('labels.filter.noTags'),
  );
  const pill = (label: string, onPress: () => void, icon?: IconName, says = label) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={says}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: icon ? 1 : 0,
        gap: 9,
        minHeight: 38,
        paddingVertical: 8,
        paddingHorizontal: 13,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
      })}
    >
      {icon ? <Icon name={icon} color={colors.link} size={16} /> : null}
      <AppText variant="link" style={{ fontSize: 13, flexShrink: 1, color: colors.link }}>
        {label}
      </AppText>
    </Pressable>
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 12,
      }}
    >
      {pill(
        names.join(' · ') || t('labels.filter.pill'),
        () => router.push({ pathname: '/transactions/filter', params: list ? { list } : {} }),
        'sliders',
        [t('labels.filter.title'), ...names].join(', '),
      )}
      {names.length ? pill(t('labels.filter.clear'), () => setLedgerFilter(NO_FILTER, list)) : null}
    </View>
  );
}

/** Money out and in on the stitched dark card, the difference under them (design financial()). */
export function FlowTotals({
  spent,
  received,
  currency,
  hidden,
  bare,
  ledger,
}: {
  /** Undefined while not loaded: a dash is shown, never a zero that could pass for the truth. */
  spent?: number;
  received?: number;
  currency: string;
  hidden: boolean;
  /** Without the difference (design totals() of places). */
  bare?: boolean;
  /** Money in first and larger, as the ledger tells it (design .lgTotals). */
  ledger?: boolean;
}) {
  const { t, lang } = useI18n();
  // The ledger's totals are income and expenses only, named as on Home: "Money in" read as every
  // green amount of the list (opening balances, reversals, money borrowed), which they do not count.
  const out = ['outgoing', t(ledger ? 'home.expenses' : 'places.spent'), spent] as const;
  const into = ['incoming', t(ledger ? 'home.income' : 'places.received'), received] as const;
  const [left, right] = ledger ? [into, out] : [out, into];
  const money = (v: number | undefined, signed = false) =>
    v === undefined ? '—' : formatMoney(v, currency, lang, { hidden, signed });
  const half = (icon: IconName, color: string, label: string, v?: number) => (
    <View accessible style={{ flex: 1, minWidth: 0, paddingHorizontal: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <Icon name={icon} color={color} size={15} />
        <AppText variant="label" style={{ color: '#fffbf1', fontSize: 13 }}>
          {label}
        </AppText>
      </View>
      {ledger ? (
        <Amount text={money(v)} currency={currency} size={22} unit={12} color="#ffffff" />
      ) : (
        <AppText
          variant="bodyStrong"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ color: '#ffffff', fontSize: 18, fontVariant: ['tabular-nums'] }}
        >
          {money(v)}
        </AppText>
      )}
    </View>
  );
  return (
    <HeroPanel round={23} stitch={STITCH} style={{ paddingTop: 16, paddingBottom: bare ? 17 : 14 }}>
      <View style={{ flexDirection: 'row' }}>
        {half(left[0], '#ffc476', left[1], left[2])}
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: '50%' }}>
          <DashedLine vertical color="#ffffff45" />
        </View>
        {half(right[0], '#98ecc0', right[1], right[2])}
      </View>
      {bare ? null : (
        <View
          accessible
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 9,
            marginTop: 13,
            marginHorizontal: 18,
            paddingTop: 11,
          }}
        >
          <DashedLine color="#ffffff45" />
          <AppText variant="small" style={{ color: '#daeae3', fontSize: 13 }}>
            {t(ledger ? 'tx.periodNet' : 'places.net')}
          </AppText>
          <AppText
            variant="label"
            style={{ color: '#ffffff', fontSize: 13.5, fontVariant: ['tabular-nums'] }}
          >
            {money(
              spent === undefined || received === undefined ? undefined : received - spent,
              received !== spent,
            )}
          </AppText>
        </View>
      )}
    </HeroPanel>
  );
}

/** What a list is narrowed by, tapped to show everything again (design .plChip). */
export function ClearChip({ text, onPress }: { text: string; onPress: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('places.clearFilter')}: ${text}`}
      onPress={onPress}
      style={({ pressed }) => ({
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 14,
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: mix(colors.green, colors.bg, pressed ? 0.16 : 0.09),
      })}
    >
      <AppText variant="label" style={{ fontSize: 13 }}>
        {text}
      </AppText>
      <Icon name="close" color={colors.ink} size={14} />
    </Pressable>
  );
}

/** What just happened, on top of the page it changed (design .plSaved). */
export function SavedNote({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginTop: 6,
        marginBottom: 6,
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 18,
        backgroundColor: mix(colors.green, colors.bg, 0.09),
      }}
    >
      <Icon name="check" color={colors.link} size={17} />
      <AppText variant="label" style={{ flex: 1, fontSize: 13, color: colors.link }}>
        {text}
      </AppText>
    </View>
  );
}

/** Tick box in place of an entry's token while choosing several (design .coCheck). */
export function SelectMark({ on }: { on: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: on ? colors.green : colors.line,
        backgroundColor: on ? colors.green : colors.paper,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {on ? <Icon name="check" color={colors.bg} size={16} /> : null}
    </View>
  );
}
