import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, Line, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Dashboard, Transaction } from '@/api';
import { AccountArt, TotalArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button, fade, rowTint, sink } from '@/components/ui';
import { LabelMark, Trail } from '@/features/labels/ui';
import { artFor } from '@/features/profiles';
import { DashedLine } from '@/features/profiles/ui';
import { type TxQuery, useLastDay } from '@/features/transactions';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { ACCOUNT_TINT, dayTotal, groupByDay, type Tint, type TxLook, txLook } from './index';

/** Rounded icon square in one of the design's tints (design .token). */
export function Token({
  icon,
  tint,
  size = 42,
  round,
  iconSize,
}: {
  icon: IconName;
  tint: Tint;
  size?: number;
  round?: boolean;
  iconSize?: number;
}) {
  const { colors } = useTheme();
  const c = colors.tints[tint];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : size * 0.35,
        backgroundColor: c.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} color={c.fg} size={iconSize ?? size * 0.5} />
    </View>
  );
}

/** 43px round button (menu, close, back in the drawer). */
export function RoundButton({
  icon,
  label,
  onPress,
  plain,
  square,
  small,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  plain?: boolean;
  /** 37px, beside a period (design .lgPeriod .round). */
  small?: boolean;
  disabled?: boolean;
  /** Soft square as tall as the search field beside it (design .plSearch .round). */
  square?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({
        opacity: disabled ? 0.35 : 1,
        width: square ? 50 : small ? 37 : 43,
        height: square ? 50 : small ? 37 : 43,
        borderRadius: square ? 16 : 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: plain ? 0 : 1,
        borderColor: colors.line,
        backgroundColor: pressed ? colors.pressedBg : plain ? 'transparent' : colors.paper,
        ...sink(pressed, 0.93),
      })}
    >
      <Icon name={icon} color={colors.ink} size={small ? 17 : 22} />
    </Pressable>
  );
}

/** Stitched amber card with something to know or to open (design .oIntro). */
export function AmberCard({
  icon,
  title,
  text,
  onPress,
}: {
  icon: IconName;
  title: string;
  text: string;
  onPress?: () => void;
}) {
  const { colors, scheme } = useTheme();
  const card =
    scheme === 'dark'
      ? { bg: colors.notice.bg, fg: colors.notice.fg, soft: colors.notice.fg, disc: '#ffffff1f' }
      : { bg: '#ffedcf', fg: '#75411e', soft: '#785b37', disc: '#ffdc9e' };
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        padding: 15,
        borderRadius: 22,
        backgroundColor: card.bg,
        ...sink(pressed),
      })}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 5,
          bottom: 5,
          left: 5,
          right: 5,
          borderWidth: 1.4,
          borderStyle: 'dashed',
          borderColor: `${card.fg}33`,
          borderRadius: 18,
        }}
      />
      <View
        style={{
          width: 42,
          height: 42,
          borderRadius: 21,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: card.disc,
        }}
      >
        <Icon name={icon} color={card.fg} size={21} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ color: card.fg }}>
          {title}
        </AppText>
        <AppText variant="small" style={{ color: card.soft, marginTop: 3 }}>
          {text}
        </AppText>
      </View>
      {onPress ? <Icon name="next" color={card.fg} size={17} /> : null}
    </Pressable>
  );
}

/** Section title with an optional link on the right (design .sectionLine). */
export function SectionLine({
  title,
  mark,
  link,
  linkIcon,
  onLink,
}: {
  title: string;
  /** Beside the title: a HelpDot. */
  mark?: ReactNode;
  link?: string;
  /** Before the link, or after it for "next". */
  linkIcon?: IconName;
  onLink?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 14,
        marginBottom: 8,
        minHeight: 29,
      }}
    >
      <View style={{ flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <AppText
          variant="heading"
          accessibilityRole="header"
          style={{ flexShrink: 1, fontSize: 18 }}
        >
          {title}
        </AppText>
        {mark}
      </View>
      {link && onLink ? (
        <Button kind="link" label={link} onPress={onLink}>
          {linkIcon ? (
            <View
              style={{
                flexDirection: linkIcon === 'next' ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Icon name={linkIcon} color={colors.link} size={16} />
              <AppText variant="link" style={{ color: colors.link }}>
                {link}
              </AppText>
            </View>
          ) : undefined}
        </Button>
      ) : null}
    </View>
  );
}

// Longer amounts get a wider account card, and the balance card drops its picture.
const isLong = (amount: string) => amount.replace(/\D*$/, '').length > 10;

/** Large amount with a small currency, shrunk to stay on one line (design amount()). */
export function Amount({
  text,
  currency,
  size,
  unit,
  color,
}: {
  text: string;
  currency: string;
  size: number;
  unit: number;
  color: string;
}) {
  const lineHeight = Math.round(size * 1.35);
  return (
    <AppText
      variant="display"
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.4}
      style={{ color, fontSize: size, lineHeight, letterSpacing: -0.04 * size }}
    >
      {text.endsWith(` ${currency}`) ? text.slice(0, -currency.length - 1) : text}
      <AppText
        variant="label"
        style={{ color, fontSize: unit, lineHeight, fontWeight: '600' }}
      >{` ${currency}`}</AppText>
    </AppText>
  );
}

/** Dark green card: total, month, and income / expenses (or "Opening balance" before any flow). */
export function BalanceCard({
  data,
  hidden,
  currency,
  onToggle,
}: {
  data: Dashboard;
  hidden: boolean;
  currency: string;
  onToggle: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const total = money(data.cashAvailable);
  const { income, expense } = data.monthlySummary;
  const month = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(
    new Date(),
  );
  // A % sized Svg keeps its first height: when the card grew, its fill stopped short of the frame.
  const [size, setSize] = useState<{ width: number; height: number }>();
  const flow = (icon: IconName, label: string, value: number, fg: string, bg: string) => (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 }}>
      <View
        style={{
          width: 29,
          height: 29,
          borderRadius: 11,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} color={fg} size={17} />
      </View>
      <View style={{ flexShrink: 1 }}>
        <AppText variant="small" style={{ color: '#d7e8df' }}>
          {label}
        </AppText>
        <AppText variant="bodyStrong" style={{ color: '#ffffff' }} numberOfLines={1}>
          {money(value)}
        </AppText>
      </View>
    </View>
  );
  return (
    <View
      onLayout={(e) => setSize(e.nativeEvent.layout)}
      style={{
        borderRadius: 24,
        overflow: 'hidden',
        padding: 20,
        paddingTop: 15,
        paddingBottom: 18,
      }}
    >
      {/* Gradient and the faint rings in the corner (design .total and its ::after). */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size?.width ?? '100%'} height={size?.height ?? '100%'}>
          <Defs>
            <LinearGradient id="total" x1="0" y1="0" x2="1" y2="0.45">
              <Stop offset="0" stopColor={colors.balance[0]} />
              <Stop offset="1" stopColor={colors.balance[1]} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#total)" />
          {/* Rings around the bottom right corner, fading out towards the left. */}
          {RINGS.map((i) => (
            <Ellipse
              key={i}
              cx="117%"
              cy="129%"
              rx={i * 12}
              ry={i * 9.8}
              stroke="#e7fbcb"
              strokeOpacity={0.1 * (1 - i / 28)}
              fill="none"
            />
          ))}
        </Svg>
      </View>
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
          borderColor: STITCH,
          borderRadius: 19,
        }}
      />
      {isLong(total) ? null : <TotalArt />}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(hidden ? 'home.showBalances' : 'home.hideBalancesA11y')}
          onPress={onToggle}
          hitSlop={8}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            height: 30,
            ...fade(pressed),
          })}
        >
          <AppText variant="label" style={{ color: '#eef8ed' }}>
            {t('home.totalBalance')}
          </AppText>
          <Icon name={hidden ? 'hide' : 'eye'} color="#eef8ed" size={19} />
        </Pressable>
        <AppText variant="small" style={{ color: '#d4e8d8' }}>
          {month}
        </AppText>
      </View>
      <View style={{ marginBottom: 16 }}>
        <Amount text={total} currency={currency} size={35} unit={14} color="#ffffff" />
      </View>
      {/* Always the month's two figures, zeros included: "Opening balance" under a total explained nothing. */}
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {flow('incoming', t('home.income'), income, '#b6efc8', 'rgba(178,250,195,0.13)')}
        {flow('outgoing', t('home.expenses'), expense, '#ffd99e', 'rgba(255,206,145,0.13)')}
      </View>
    </View>
  );
}

const RINGS = Array.from({ length: 27 }, (_, i) => i + 1);
/** Dashed frame inside the green cards of Home and All tools. */
export const STITCH = '#a9d1b33d';

/** One account in the horizontal rail (design .mini). */
export function AccountCard({
  account,
  hidden,
  onPress,
}: {
  account: Dashboard['accounts'][number];
  hidden: boolean;
  onPress: () => void;
}) {
  const { lang } = useI18n();
  const { colors } = useTheme();
  const tint = colors.tints[ACCOUNT_TINT[account.type] ?? 'mint'];
  const amount = formatMoney(account.currentBalance, account.currency, lang, { hidden });
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: isLong(amount) ? 235 : 158,
        minHeight: 102,
        padding: 14,
        borderRadius: 19,
        overflow: 'hidden',
        backgroundColor: tint.bg,
        justifyContent: 'space-between',
        ...sink(pressed, 0.93),
      })}
    >
      {/* The two soft circles in the corner. */}
      <View style={[circle, { right: -50, bottom: -41, backgroundColor: tint.fg }]} />
      <View style={[circle, { right: -23, bottom: -62, backgroundColor: tint.fg }]} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            backgroundColor: 'rgba(255,255,255,0.72)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AccountArt name={artFor(account.type)} size={28} />
        </View>
        <AppText variant="label" style={{ color: colors.onTint, flexShrink: 1 }} numberOfLines={1}>
          {account.name}
        </AppText>
      </View>
      <View style={{ marginTop: 10 }}>
        <Amount
          text={amount}
          currency={account.currency}
          size={20}
          unit={11}
          color={colors.onTint}
        />
      </View>
    </Pressable>
  );
}
const circle = {
  position: 'absolute',
  width: 114,
  height: 114,
  borderRadius: 57,
  opacity: 0.06,
} as const;

/** Dashed "Add account" card at the end of the rail. */
export function NewCard({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: 158,
        minHeight: 102,
        borderRadius: 19,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: colors.pressedBorder,
        backgroundColor: pressed ? colors.pressedBg : 'transparent',
        ...sink(pressed, 0.93),
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
      })}
    >
      <Icon name="plus" color={colors.ink} size={19} />
      <AppText variant="label">{label}</AppText>
    </Pressable>
  );
}

/** Tool shortcut: a round token in a dashed orbit over its name (design .shortcut). */
export function Shortcut({
  icon,
  tint,
  label,
  onPress,
  size = 50,
  bare,
  disabled,
}: {
  icon: IconName;
  tint: Tint;
  label: string;
  onPress: () => void;
  size?: number;
  /** No fill inside the orbit (More, on Home). */
  bare?: boolean;
  disabled?: boolean;
}) {
  const { colors, scheme } = useTheme();
  const night = scheme === 'dark';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        width: '33.33%',
        alignItems: 'center',
        gap: 7,
        paddingVertical: 4,
        opacity: disabled ? 0.4 : 1,
        ...sink(pressed, 0.93),
      })}
    >
      <View>
        {bare ? (
          <View
            style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={icon} color={night ? '#b9d2bf' : colors.tints[tint].fg} size={26} />
          </View>
        ) : (
          <Token icon={icon} tint={tint} size={size} iconSize={Math.round(size * 0.45)} round />
        )}
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -4.4,
            bottom: -4.4,
            left: -4.4,
            right: -4.4,
            borderRadius: size,
            borderWidth: 1.4,
            borderStyle: 'dashed',
            borderColor: night
              ? '#ffffff30'
              : bare
                ? colors.hero.stitch
                : `${colors.tints[tint].fg}57`,
          }}
        />
      </View>
      <AppText variant="label" center numberOfLines={1} style={{ fontSize: 13.5 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** White rounded panel (design .day). */
export function Panel({ children, style }: { children: ReactNode; style?: object }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.paper,
          borderRadius: 23,
          borderWidth: 1,
          borderColor: colors.line,
          overflow: 'hidden', // a held row's tint stops at the card's border and corners
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** How a list names its entries; `via` stands in place of the account, `mark` of the token. */
export type EntryLook = (tx: Transaction) => TxLook & { via?: string; mark?: ReactNode };

/** What the small line says in place of the account, where every entry is in the same one. */
type Via = (tx: Transaction) => string;

/** A few entries on one thread in a card without dates (design txList, not grouped). */
export function TransactionThread({
  items,
  hidden,
  look,
  via,
  onPress,
}: {
  items: Transaction[];
  hidden: boolean;
  look?: EntryLook;
  via?: Via;
  onPress: (tx: Transaction) => void;
}) {
  return (
    <Panel style={{ paddingHorizontal: 16 }}>
      {items.map((tx, i) => (
        <Entry
          key={tx.id}
          tx={tx}
          hidden={hidden}
          look={look}
          via={via}
          when="short"
          first={i === 0}
          last={i === items.length - 1}
          onPress={() => onPress(tx)}
        />
      ))}
    </Panel>
  );
}

/**
 * Transactions in dated cards, each card's entries hanging on one stitched thread (design txList).
 * `more`: the list stops before the last entry, so its last day may be cut short; `query` says which
 * entries the list is made of, to total that day in full. `trail` adds each entry's labels.
 */
export function TransactionDays({
  items,
  hidden,
  more,
  query,
  look,
  via,
  trail,
  onPress,
}: {
  items: Transaction[];
  hidden: boolean;
  more: boolean;
  query?: TxQuery;
  look?: EntryLook;
  via?: Via;
  /** Its category, place, collection and tags under the name, or lines of the list's own. */
  trail?: boolean | ((tx: Transaction) => ReactNode);
  onPress: (tx: Transaction) => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const lastDay = useLastDay(items, more, query);
  return groupByDay(items).map((day, d, days) => {
    const total = dayTotal(more && d === days.length - 1 ? lastDay : day.items, look);
    return (
      <Panel key={day.key} style={{ paddingHorizontal: 16, paddingTop: 13, marginBottom: 12 }}>
        <View
          accessibilityRole="header"
          accessible
          style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7, paddingBottom: 10 }}
        >
          <AppText variant="label" style={{ fontWeight: '800' }}>
            {day.when instanceof Date
              ? formatDate(day.when, lang, 'full')
              : t(day.when === 'today' ? 'home.today' : 'home.yesterday')}
          </AppText>
          {day.when instanceof Date ? null : (
            <AppText variant="small" style={{ fontSize: 12, fontWeight: '600' }}>
              {formatDate(day.items[0].date, lang, 'day')}
            </AppText>
          )}
          {total === null ? null : (
            <AppText
              variant="small"
              numberOfLines={1}
              style={{
                flex: 1,
                textAlign: 'right',
                fontSize: 12,
                fontWeight: '700',
                fontVariant: ['tabular-nums'],
              }}
            >
              {formatMoney(total, day.items[0].currency, lang, { hidden, signed: true })}
            </AppText>
          )}
        </View>
        <View>
          <DashedLine color={colors.line} />
          {day.items.map((tx, i) => (
            <Entry
              key={tx.id}
              tx={tx}
              hidden={hidden}
              look={look}
              via={via}
              trail={trail}
              first={i === 0}
              last={i === day.items.length - 1}
              onPress={() => onPress(tx)}
            />
          ))}
        </View>
      </Panel>
    );
  });
}

const FLOW_ICON = { in: 'incoming', out: 'outgoing', both: 'swap' } as const;

/** Small arrow at the corner of a 40px mark: money in, out, or both ways (design .entryFlow). */
export function FlowBadge({ flow }: { flow: keyof typeof FLOW_ICON }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        position: 'absolute',
        left: 25,
        top: 23,
        width: 21,
        height: 21,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: colors.paper,
        backgroundColor: colors.flow[flow],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={FLOW_ICON[flow]} color="#ffffff" size={10} strokeWidth={3} />
    </View>
  );
}

/** One transaction on the thread (design .day .entry). */
function Entry({
  tx,
  hidden,
  look: named,
  via,
  trail,
  when = 'time',
  first,
  last,
  onPress,
}: {
  tx: Transaction;
  hidden: boolean;
  look?: EntryLook;
  via?: Via;
  /** Its category, place, collection and tags under the name, or lines of the list's own. */
  trail?: boolean | ((tx: Transaction) => ReactNode);
  /** What the small line says of the moment: the hour, or the day when the card has no date. */
  when?: 'time' | 'short';
  first: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const look: ReturnType<EntryLook> = named?.(tx) ?? txLook(tx, t);
  const amount = formatMoney(Math.abs(Number(tx.amount)) * (look.sign || 1), tx.currency, lang, {
    hidden,
    signed: look.sign !== 0,
  });
  // A list with its own names keeps its own tokens too.
  const mark = named ? null : tx.category;
  const time = formatDate(tx.date, lang, when);
  // The token is already the same arrow when the entry has no category.
  const arrow = !mark && !look.mark && (look.icon === 'incoming' || look.icon === 'outgoing');
  // Measured: a % sized Svg keeps its first height, which broke the thread beside taller rows.
  const [thread, setThread] = useState<number>();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 62,
        // The card's own edge room is in its first and last rows: a held row's tint reaches the border.
        paddingTop: first ? 14 : 9,
        paddingBottom: last ? 14 : 9,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        ...rowTint(pressed),
      })}
    >
      {first && last ? null : (
        <View
          pointerEvents="none"
          onLayout={(e) => setThread(e.nativeEvent.layout.height)}
          style={{
            position: 'absolute',
            left: 19,
            width: 1.4,
            top: first ? '50%' : 0,
            bottom: last ? '50%' : 0,
          }}
        >
          <Svg width={1.4} height={thread ?? '100%'}>
            <Line
              x1="0.7"
              x2="0.7"
              y1="0"
              y2="100%"
              stroke={colors.hero.stitch}
              strokeWidth={1.4}
              strokeDasharray="4 4"
            />
          </Svg>
        </View>
      )}
      <View>
        {look.mark ? (
          look.mark
        ) : mark ? (
          <LabelMark item={mark} size={40} iconSize={20} />
        ) : (
          <Token icon={look.icon} tint={look.tint} size={40} round iconSize={20} />
        )}
        {look.sign && !arrow ? <FlowBadge flow={look.sign > 0 ? 'in' : 'out'} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15 }}>
          {look.title}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12 }}>
          {[
            tx.isReversed ? t('accounts.reversed') : null,
            when === 'short' ? time : null,
            look.via ?? via?.(tx) ?? tx.account?.name,
            when === 'time' ? time : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </AppText>
        {typeof trail === 'function' ? (
          trail(tx)
        ) : trail ? (
          <Trail
            category={tx.category}
            place={tx.place}
            collection={tx.collection}
            tags={tx.tags}
          />
        ) : null}
      </View>
      <AppText
        variant="bodyStrong"
        // Green says money came in: a move between the user's own accounts or funds keeps its sign, not the colour.
        tone={tx.isReversed ? 'muted' : look.sign > 0 && !tx.linkedTransactionId ? 'credit' : 'ink'}
        style={{
          fontSize: 14.5,
          fontVariant: ['tabular-nums'],
          textDecorationLine: tx.isReversed ? 'line-through' : 'none',
        }}
      >
        {amount}
      </AppText>
    </Pressable>
  );
}
