import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Transaction } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button, DashedLine, rowTint, Title } from '@/components/ui';
import { type Tint, txLook } from '@/features/home';
import { Amount, Panel, STITCH, Token } from '@/features/home/ui';
import { mix } from '@/features/labels';
import { LabelMark, Trail } from '@/features/labels/ui';
import { HeroPanel, Ring } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { filterNames, NO_FILTER, setLedgerFilter, useLedgerFilter } from './index';

/** One entry in a boxed list (design .pRow): token, title, small line, signed amount. */
export function EntryRow({
  icon,
  tint,
  title,
  sub,
  value,
  positive,
  first,
  dim,
  tokenSize = 39,
  mark,
  trail,
  top,
  onPress,
}: {
  icon: IconName;
  tint: Tint;
  title: string;
  sub: string;
  value: string;
  positive?: boolean;
  first?: boolean;
  dim?: boolean;
  tokenSize?: number;
  /** Shown in place of the token (a category's mark). */
  mark?: ReactNode;
  /** More lines under the name (category, tags). */
  trail?: ReactNode;
  /** Align to the top: the row is tall because of its tags (design .pRow:has(.txMini)). */
  top?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 67,
        paddingVertical: top ? 14 : 10,
        flexDirection: 'row',
        alignItems: top ? 'flex-start' : 'center',
        gap: 12,
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
        opacity: dim ? 0.5 : 1,
        ...rowTint(pressed),
      })}
    >
      {mark ?? <Token icon={icon} tint={tint} size={tokenSize} />}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
          {title}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
          {sub}
        </AppText>
        {trail}
      </View>
      <AppText
        variant="bodyStrong"
        tone={positive ? 'credit' : 'ink'}
        style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}
      >
        {value}
      </AppText>
    </Pressable>
  );
}

/** Entries of any type in one box (design txHistory rows): date and account under the name. */
export function EntryRows({
  items,
  hidden,
  onPress,
  selected,
}: {
  items: Transaction[];
  hidden: boolean;
  onPress: (tx: Transaction) => void;
  /** Select mode: a check in place of the token, and the entry's collection in its line. */
  selected?: (tx: Transaction) => boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((tx, i) => {
        const look = txLook(tx, t);
        return (
          <EntryRow
            key={tx.id}
            first={i === 0}
            icon={look.icon}
            tint={look.tint}
            title={look.title || t('tx.entry')}
            sub={[
              tx.isReversed ? t('accounts.reversed') : null,
              formatDate(tx.date, lang, 'short'),
              tx.account?.name,
              selected ? tx.collection?.name : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            value={formatMoney(Math.abs(Number(tx.amount)) * (look.sign || 1), tx.currency, lang, {
              hidden,
              signed: look.sign !== 0,
            })}
            positive={look.sign > 0}
            dim={tx.isReversed}
            mark={
              selected ? (
                <Check on={selected(tx)} />
              ) : tx.category ? (
                <LabelMark item={tx.category} size={39} />
              ) : undefined
            }
            trail={<Trail category={tx.category} tags={tx.tags} />}
            top={!!tx.tags?.length}
            onPress={() => onPress(tx)}
          />
        );
      })}
    </Panel>
  );
}

function Check({ on }: { on: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      style={{
        width: 39,
        height: 39,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          borderWidth: 2,
          borderColor: on ? colors.green : colors.line,
          backgroundColor: on ? colors.green : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {on ? <Icon name="check" color="#ffffff" size={15} /> : null}
      </View>
    </View>
  );
}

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

/** What a list is narrowed by, opening the filter page (design .txFilter). `list`: whose filter. */
export function FilterPill({ list }: { list?: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const names = filterNames(
    useLedgerFilter(list),
    t('labels.filter.uncategorized'),
    t('labels.filter.noTags'),
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 9,
        marginBottom: 13,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('labels.filter.title')}
        onPress={() =>
          router.push({ pathname: '/transactions/filter', params: list ? { list } : {} })
        }
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          flexShrink: 1,
          gap: 6,
          minHeight: 36,
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <Icon name="sliders" color={colors.link} size={16} />
        <AppText variant="link" style={{ fontSize: 13, flexShrink: 1, color: colors.link }}>
          {names.join(' · ') || t('labels.filter.pill')}
        </AppText>
      </Pressable>
      {names.length ? (
        <Button
          kind="link"
          label={t('labels.filter.clear')}
          onPress={() => setLedgerFilter(NO_FILTER, list)}
        />
      ) : null}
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
}: {
  spent: number;
  received: number;
  currency: string;
  hidden: boolean;
  /** Without the difference (design totals() of places). */
  bare?: boolean;
}) {
  const { t, lang } = useI18n();
  const half = (icon: IconName, color: string, label: string, v: number) => (
    <View accessible style={{ flex: 1, minWidth: 0, paddingHorizontal: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <Icon name={icon} color={color} size={15} />
        <AppText variant="label" style={{ color: '#fffbf1', fontSize: 13 }}>
          {label}
        </AppText>
      </View>
      <AppText
        variant="bodyStrong"
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: '#ffffff', fontSize: 18, fontVariant: ['tabular-nums'] }}
      >
        {formatMoney(v, currency, lang, { hidden })}
      </AppText>
    </View>
  );
  return (
    <HeroPanel round={23} stitch={STITCH} style={{ paddingTop: 16, paddingBottom: bare ? 17 : 14 }}>
      <View style={{ flexDirection: 'row' }}>
        {half('outgoing', '#ffc476', t('places.spent'), spent)}
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: '50%' }}>
          <DashedLine vertical color="#ffffff45" />
        </View>
        {half('incoming', '#98ecc0', t('places.received'), received)}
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
            {t('places.net')}
          </AppText>
          <AppText
            variant="label"
            style={{ color: '#ffffff', fontSize: 13.5, fontVariant: ['tabular-nums'] }}
          >
            {formatMoney(received - spent, currency, lang, { hidden, signed: received !== spent })}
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
