import { type ReactNode, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Account } from '@/api';
import { AccountArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, Button, sink } from '@/components/ui';
import { type MoneyTab, setMoneyTab } from '@/features/funds/tab';
import type { Tint } from '@/features/home';
import { Token } from '@/features/home/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { kindLine, lookOf } from './index';

/** Token, name and "Type · •••• 1234" (design .aIdentity). */
export function Identity({ account, right }: { account: Account; right?: ReactNode }) {
  const { t } = useI18n();
  const look = lookOf(account);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Token icon={look.icon} tint={look.tint} size={43} iconSize={22} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15 }}>
          {account.name}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12 }}>
          {kindLine(account, t)}
        </AppText>
      </View>
      {right}
    </View>
  );
}

/** Small green "Default" pill with a filled star (design .aDefault). */
export function DefaultBadge() {
  const { t } = useI18n();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#e5f3e5',
        borderRadius: 12,
        paddingVertical: 4,
        paddingHorizontal: 8,
      }}
    >
      <Icon name="star" color="#205840" size={12} fill />
      <AppText style={{ fontSize: 10.5, fontWeight: '700', color: '#205840' }}>
        {t('accounts.default')}
      </AppText>
    </View>
  );
}

/** One account in the list (design .aCard): identity, default badge, balance. */
export function AccountCard({
  account,
  hidden,
  onPress,
}: {
  account: Account;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: colors.line,
        paddingVertical: 13,
        paddingHorizontal: 16,
        marginBottom: 10,
      })}
    >
      <Identity
        account={account}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {account.isDefault ? <DefaultBadge /> : null}
            <Icon name="next" color={colors.muted} size={18} />
          </View>
        }
      />
      <AppText
        variant="heading"
        numberOfLines={1}
        style={{ marginTop: 10, fontSize: 21, fontVariant: ['tabular-nums'] }}
      >
        {formatMoney(Number(account.currentBalance ?? 0), account.currency, lang, { hidden })}
      </AppText>
      {account.allocatedBalance ? (
        <AppText variant="small" style={{ marginTop: 2 }}>
          {t('accounts.allocated', {
            amount: formatMoney(account.allocatedBalance, account.currency, lang, { hidden }),
          })}
        </AppText>
      ) : null}
    </Pressable>
  );
}

/** Dark green balance card (design .aBalance). Sized from layout: a % sized Svg keeps its first height. */
export function MoneyCard({ children }: { children: ReactNode }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View
      onLayout={(e) => setSize(e.nativeEvent.layout)}
      style={{ borderRadius: 25, overflow: 'hidden', padding: 20, paddingTop: 18 }}
    >
      <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="acc" x1="0" y1="0" x2="1" y2="0.6">
            <Stop offset="0" stopColor="#113e32" />
            <Stop offset="1" stopColor="#236348" />
          </LinearGradient>
        </Defs>
        <Rect width={size.width} height={size.height} fill="url(#acc)" />
      </Svg>
      {children}
    </View>
  );
}

/** An account's picture on its tint, or the icon chosen for it (design accountStamp()). */
export function AccountStamp({
  account,
  size = 36,
}: {
  account: Pick<Account, 'type' | 'icon' | 'color'>;
  size?: number;
}) {
  const { colors } = useTheme();
  const { icon, tint } = lookOf(account);
  const art = ACCOUNT_KINDS.find((k) => k.art === icon)?.art;
  if (!art) return <Token icon={icon} tint={tint} size={size} iconSize={size * 0.55} />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 3,
        backgroundColor: colors.tints[tint].bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AccountArt name={art} size={size * 0.84} />
    </View>
  );
}

/** Light text on the money card. */
export const onCard = { soft: '#d7e8df', strong: '#ffffff' };

/** Sheet row with an icon (design .pOption in aMenu / aOptions). */
export function SheetOption({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const { colors } = useTheme();
  const color = danger ? colors.warn : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        minHeight: 54,
        paddingHorizontal: 6,
        borderRadius: 16,
        backgroundColor: pressed ? colors.pressedBg : 'transparent',
      })}
    >
      <Icon name={icon} color={color} size={21} />
      <AppText variant="bodyStrong" style={{ color, flex: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

export type ConfirmProps = {
  visible: boolean;
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
  busy?: boolean;
  /** Label of the second button; defaults to Cancel. */
  cancel?: string;
};

/** Question with a main and a cancel button, in a bottom sheet (design pNotice confirms). */
export function ConfirmSheet({
  visible,
  title,
  text,
  action,
  onConfirm,
  onClose,
  danger,
  busy,
  cancel,
}: ConfirmProps) {
  const { t } = useI18n();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <AppText style={{ marginBottom: 22 }}>{text}</AppText>
      <View style={{ gap: 10 }}>
        <Button
          kind={danger ? 'danger' : 'primary'}
          label={action}
          loading={busy}
          onPress={onConfirm}
        />
        <Button kind="secondary" label={cancel ?? t('common.cancel')} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

/** Label / value pair in the info and summary panels. */
export function InfoLine({
  label,
  value,
  first,
}: {
  label: string;
  value: string;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 16,
        paddingVertical: 13,
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
      }}
    >
      <AppText variant="small">{label}</AppText>
      <AppText variant="label" style={{ flexShrink: 1, textAlign: 'right' }}>
        {value}
      </AppText>
    </View>
  );
}

/** Round floating button above the tab bar (design .pAdd). */
export function Fab({
  label,
  onPress,
  icon = 'plus',
  low,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** On a page without the tab bar (design .organize .pAdd). */
  low?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        position: 'absolute',
        right: 20,
        bottom: insets.bottom + (low ? 40 : 96),
        width: 58,
        height: 58,
        borderRadius: 19,
        backgroundColor: pressed ? colors.greenPressed : colors.green,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 4,
        ...sink(pressed, 0.93),
      })}
    >
      <Icon name={icon} color={colors.onGreen} size={26} />
    </Pressable>
  );
}

/** Share of the total set aside in funds (design aBalance allocation bar and legend). */
export function AllocationBar({
  total,
  allocated,
  label,
}: {
  total: number;
  allocated: number;
  label: (v: number) => string;
}) {
  const { t } = useI18n();
  const share = total > 0 ? Math.min(1, Math.max(0, allocated / total)) : 0;
  const dot = (color: string) => ({ width: 8, height: 8, borderRadius: 4, backgroundColor: color });
  return (
    <View style={{ marginTop: 16 }}>
      <View
        style={{
          height: 8,
          borderRadius: 4,
          overflow: 'hidden',
          flexDirection: 'row',
          backgroundColor: 'rgba(255,255,255,0.18)',
        }}
      >
        <View style={{ width: `${share * 100}%`, backgroundColor: '#ffbc56' }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 16, marginTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={dot('#ffbc56')} />
          <AppText variant="small" style={{ color: onCard.soft }}>
            {t('accounts.inFunds')} · {label(allocated)}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={dot('rgba(255,255,255,0.5)')} />
          <AppText variant="small" style={{ color: onCard.soft }}>
            {t('accounts.freeToUse')} · {label(total - allocated)}
          </AppText>
        </View>
      </View>
    </View>
  );
}

/** One-choice pill group (design oSegment chips). */
export function Chips<K extends string>({
  items,
  value,
  label,
  onChange,
  spread,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  onChange: (k: K) => void;
  /** One line across the width (design .pChips). */
  spread?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: spread ? 'nowrap' : 'wrap',
        justifyContent: spread ? 'space-between' : 'flex-start',
        gap: spread ? 7 : 8,
      }}
    >
      {items.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(k)}
            style={{
              paddingHorizontal: 14,
              height: spread ? 35 : 38,
              borderRadius: 19,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: on ? colors.green : colors.line,
              backgroundColor: on ? colors.green : colors.paper,
            }}
          >
            <AppText
              variant="label"
              numberOfLines={1}
              style={{ fontSize: spread ? 12.5 : 13, color: on ? colors.onGreen : colors.ink }}
            >
              {label(k)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Accounts / Funds / Shared funds (design moneyTabs). Shared funds open once built. */
export function MoneyTabs({ value }: { value: MoneyTab }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const tabs = [
    { key: 'accounts', label: t('accounts.tabs.accounts') },
    { key: 'funds', label: t('accounts.tabs.funds') },
    { key: 'shared', label: t('accounts.tabs.shared') },
  ] as const;
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        marginTop: 16,
        padding: 4,
        borderRadius: 16,
        backgroundColor: colors.paper,
        borderWidth: 1,
        borderColor: colors.line,
      }}
    >
      {tabs.map((tab) => {
        const on = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => setMoneyTab(tab.key)}
            style={{
              flex: 1,
              height: 38,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.green : 'transparent',
            }}
          >
            <AppText
              variant="label"
              numberOfLines={1}
              style={{ fontSize: 13, color: on ? colors.onGreen : colors.muted }}
            >
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Round colour choice of the appearance sheets (design .aSwatches). */
export function Swatch({ tint, on, onPress }: { tint: Tint; on: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={tint}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={{
        width: 46,
        height: 46,
        borderRadius: 23,
        borderWidth: 3,
        borderColor: on ? colors.green : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          backgroundColor: colors.tints[tint].bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {on ? <Icon name="check" color={colors.tints[tint].fg} size={18} /> : null}
      </View>
    </Pressable>
  );
}

/** Icon choice of the appearance sheets (design .oIcons). */
export function IconChoice({
  name,
  tint,
  on,
  onPress,
}: {
  name: IconName;
  tint: Tint;
  on: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={name}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={{
        width: 52,
        height: 52,
        borderRadius: 17,
        borderWidth: 2,
        borderColor: on ? colors.green : colors.line,
        backgroundColor: on ? colors.tints[tint].bg : colors.paper,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={name} color={on ? colors.tints[tint].fg : colors.ink} size={23} />
    </Pressable>
  );
}
