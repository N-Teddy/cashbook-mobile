import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Dashboard, Transaction } from '@/api';
import { AccountArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button } from '@/components/ui';
import { artFor } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { ACCOUNT_TINT, groupByDay, type Tint, txLook } from './index';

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
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  plain?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => ({
        width: 43,
        height: 43,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: plain ? 0 : 1,
        borderColor: colors.line,
        backgroundColor: pressed ? colors.pressedBg : plain ? 'transparent' : colors.paper,
      })}
    >
      <Icon name={icon} color={colors.ink} size={22} />
    </Pressable>
  );
}

/** Section title with an optional link on the right (design .sectionLine). */
export function SectionLine({
  title,
  link,
  onLink,
}: {
  title: string;
  link?: string;
  onLink?: () => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 22,
        marginBottom: 10,
        minHeight: 29,
      }}
    >
      <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 18 }}>
        {title}
      </AppText>
      {link && onLink ? <Button kind="link" label={link} onPress={onLink} /> : null}
    </View>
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
  const { income, expense } = data.monthlySummary;
  const month = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(
    new Date(),
  );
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
    <View style={{ borderRadius: 24, overflow: 'hidden', padding: 20, paddingTop: 15 }}>
      {/* Gradient and the faint rings in the corner (design .total and its ::after). */}
      <View style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="total" x1="0" y1="0" x2="1" y2="0.45">
              <Stop offset="0" stopColor={colors.balance[0]} />
              <Stop offset="1" stopColor={colors.balance[1]} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#total)" />
          {[60, 90, 120, 150, 180].map((r) => (
            <Ellipse
              key={r}
              cx="112%"
              cy="125%"
              rx={r * 1.22}
              ry={r}
              stroke="#e7fbcb"
              strokeOpacity={0.09}
              fill="none"
            />
          ))}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(hidden ? 'home.showBalances' : 'home.hideBalancesA11y')}
          onPress={onToggle}
          hitSlop={8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 30 }}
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
      <AppText
        variant="display"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.4}
        style={{ color: '#ffffff', fontSize: 35, lineHeight: 47, marginTop: 4, marginBottom: 14 }}
      >
        {money(data.cashAvailable)}
      </AppText>
      {income || expense ? (
        <View style={{ flexDirection: 'row', gap: 16 }}>
          {flow('incoming', t('home.income'), income, '#b6efc8', 'rgba(178,250,195,0.13)')}
          {flow('outgoing', t('home.expenses'), expense, '#ffd99e', 'rgba(255,206,145,0.13)')}
        </View>
      ) : (
        <AppText variant="small" style={{ color: '#d7e8df' }}>
          {t('home.openingBalance')}
        </AppText>
      )}
    </View>
  );
}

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
        width: amount.length > 14 ? 235 : 158,
        minHeight: 102,
        padding: 14,
        borderRadius: 19,
        overflow: 'hidden',
        backgroundColor: tint.bg,
        justifyContent: 'space-between',
        opacity: pressed ? 0.85 : 1,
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
        <AppText variant="label" style={{ color: '#17392f', flexShrink: 1 }} numberOfLines={1}>
          {account.name}
        </AppText>
      </View>
      <AppText
        variant="heading"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.5}
        style={{ color: '#15382f', fontSize: 20, marginTop: 12 }}
      >
        {amount}
      </AppText>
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

/** Tool shortcut: tinted token over its name (design .shortcut). */
export function Shortcut({
  icon,
  tint,
  label,
  onPress,
  selected,
  size = 54,
  disabled,
}: {
  icon: IconName;
  tint: Tint;
  label: string;
  onPress: () => void;
  /** Edit mode: shows a check badge. */
  selected?: boolean;
  size?: number;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={selected === undefined ? { disabled } : { selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        width: '33.33%',
        alignItems: 'center',
        gap: 7,
        paddingVertical: 4,
        opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
      })}
    >
      <View>
        <Token icon={icon} tint={tint} size={size} iconSize={26} />
        {selected ? (
          <View
            style={{
              position: 'absolute',
              top: -5,
              right: -7,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: colors.green,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="check" color={colors.onGreen} size={13} />
          </View>
        ) : null}
      </View>
      <AppText variant="label" center numberOfLines={1} style={{ fontSize: 13.5 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** White rounded panel (design .day and .homeScroll > .shortcuts). */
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
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** Recent transactions grouped by day (design .day / .entry). */
export function TransactionDays({
  items,
  hidden,
  onPress,
}: {
  items: Transaction[];
  hidden: boolean;
  onPress: (tx: Transaction) => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  return (
    <>
      {groupByDay(items).map((day) => (
        <Panel
          key={day.key}
          style={{ paddingHorizontal: 16, paddingTop: 15, paddingBottom: 4, marginBottom: 12 }}
        >
          <AppText variant="small" style={{ marginBottom: 3 }}>
            {day.when === 'today'
              ? t('home.today')
              : day.when === 'yesterday'
                ? t('home.yesterday')
                : formatDate(day.when, lang, 'full')}
          </AppText>
          {day.items.map((tx, i) => {
            const look = txLook(tx, t);
            const amount = formatMoney(
              Math.abs(Number(tx.amount)) * (look.sign || 1),
              tx.currency,
              lang,
              {
                hidden,
                signed: look.sign !== 0,
              },
            );
            return (
              <Pressable
                key={tx.id}
                accessibilityRole="button"
                onPress={() => onPress(tx)}
                style={({ pressed }) => ({
                  minHeight: 69,
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 11,
                  borderTopWidth: i ? 1 : 0,
                  borderColor: colors.line,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <Token icon={look.icon} tint={look.tint} size={40} round iconSize={20} />
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" numberOfLines={1}>
                    {look.title}
                  </AppText>
                  <AppText variant="small" numberOfLines={1}>
                    {tx.isReversed
                      ? `${t('accounts.reversed')} · ${tx.account?.name ?? ''}`
                      : (tx.account?.name ?? '')}
                  </AppText>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <AppText
                    variant="bodyStrong"
                    tone={look.sign > 0 ? 'credit' : 'ink'}
                    style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}
                  >
                    {amount}
                  </AppText>
                  <AppText variant="small">{formatDate(tx.date, lang, 'time')}</AppText>
                </View>
              </Pressable>
            );
          })}
        </Panel>
      ))}
    </>
  );
}
