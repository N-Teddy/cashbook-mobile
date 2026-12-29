import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Account } from '@/api';
import { AccountArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  DashedLine,
  EmptyState,
  Input,
  rowTint,
  Screen,
  sink,
  Title,
} from '@/components/ui';
import { type MoneyTab, setMoneyTab } from '@/features/funds/tab';
import { type Tint, useHomePrefs } from '@/features/home';
import { Amount, Panel, STITCH, Token } from '@/features/home/ui';
import { Segment } from '@/features/labels/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { HeroPanel } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { feel } from '@/lib/haptics';
import { groupDigits, ungroupDigits } from '@/lib/money';
import { useTheme } from '@/theme';
import { kindLine, lookOf } from './index';

type Look = Pick<Account, 'type' | 'icon' | 'color'>;
export const artOf = (a: Look) => ACCOUNT_KINDS.find((k) => k.art === lookOf(a).icon)?.art;

/** An account's picture on its tint, or the icon chosen for it (design accountStamp()). */
export function AccountStamp({ account, size = 36 }: { account: Look; size?: number }) {
  const { colors } = useTheme();
  const { icon, tint } = lookOf(account);
  const art = artOf(account);
  if (!art) return <Token icon={icon} tint={tint} size={size} iconSize={size * 0.55} round />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.art[tint],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AccountArt name={art} size={size * 0.84} />
    </View>
  );
}

/** A picture on a ticket stub: the night stubs are deep, so it keeps a pale disc of its own there. */
export function ArtGround({ tint, children }: { tint: Tint; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: colors.art[tint],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </View>
  );
}

/** The same picture on a pale disc, for the green cards; `sun` marks the receiving side (design pic()). */
export function AccountDisc({
  account,
  size = 52,
  sun,
}: {
  account: Look;
  size?: number;
  sun?: boolean;
}) {
  const art = artOf(account);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: sun ? '#f8e8c9' : '#e3eddb',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {art ? (
        <AccountArt name={art} size={size - 10} />
      ) : (
        <Icon name={lookOf(account).icon} color="#174c3c" size={size / 2} />
      )}
    </View>
  );
}

/** Token, name and "Type · •••• 1234" (design .aIdentity). */
export function Identity({ account, size = 43 }: { account: Account; size?: number }) {
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, flex: 1, minWidth: 0 }}>
      <AccountStamp account={account} size={size} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15 }}>
          {account.name}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, marginTop: 2 }}>
          {kindLine(account, t)}
        </AppText>
      </View>
    </View>
  );
}

/**
 * The amount being recorded and the account it touches, on one green slip (design .txSlip): which
 * way the money goes, the amount as it is typed, then `children`, the SlipAccount rows.
 */
export function MoneySlip({
  flow,
  label,
  currency,
  value,
  onChange,
  children,
}: {
  flow: 'in' | 'out' | 'both';
  label: string;
  currency: string;
  /** The plain number text; it is shown with its thousands apart. */
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const shown = groupDigits(value, lang);
  return (
    <View style={{ marginTop: 8 }}>
      <HeroPanel
        round={24}
        stitch={STITCH}
        style={{ paddingTop: 17, paddingHorizontal: 19, paddingBottom: 6 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.flow[flow],
            }}
          >
            <Icon
              name={flow === 'both' ? 'swap' : flow === 'in' ? 'incoming' : 'outgoing'}
              color="#ffffff"
              size={12}
              strokeWidth={3}
            />
          </View>
          <AppText variant="label" style={{ flex: 1, color: '#e0eee1', fontSize: 13 }}>
            {label}
          </AppText>
          <AppText variant="label" style={{ color: '#bcd6a7', fontSize: 13, letterSpacing: 0.5 }}>
            {currency}
          </AppText>
        </View>
        <Input
          accessibilityLabel={t('accounts.amount')}
          value={shown}
          onChangeText={(v) => onChange(ungroupDigits(v, lang))}
          placeholder="0"
          placeholderTextColor="#fff7dc70"
          selectionColor="#ffca62"
          keyboardType="decimal-pad"
          selectTextOnFocus
          // The amount is what these screens are opened for.
          autoFocus
          style={{
            marginTop: 4,
            marginBottom: 11,
            paddingVertical: 2,
            color: '#fff7dc',
            // Shrinks with the digits like the design's --valueSize.
            fontSize: Math.max(26, Math.min(44, Math.floor(500 / Math.max(1, shown.length)))),
            fontWeight: '800',
            letterSpacing: -1.6,
            fontVariant: ['tabular-nums'],
          }}
        />
        {children}
      </HeroPanel>
    </View>
  );
}

/** One account of a MoneySlip, tapped to choose another (design .txFrom, .txSlip .aPick). */
export function SlipAccount({
  account,
  label,
  balance,
  end,
  onPress,
}: {
  account?: Account;
  label: string;
  balance: string;
  /** One side of a transfer: the balance goes under the name, and the receiving side is warmer. */
  end?: 'from' | 'to';
  onPress?: () => void;
}) {
  const { t } = useI18n();
  const small = { color: '#bcd6a7', fontSize: 11.5, lineHeight: 16, fontWeight: '600' as const };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${account?.name ?? t('accounts.choose')}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 67,
        paddingVertical: 12,
        ...sink(pressed),
      })}
    >
      <DashedLine color="#ffffff3d" />
      {account ? <AccountDisc account={account} size={42} sun={end === 'to'} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText
          style={
            end
              ? {
                  ...small,
                  fontSize: 10.5,
                  lineHeight: 14,
                  fontWeight: '700',
                  letterSpacing: 0.6,
                  textTransform: 'uppercase',
                }
              : small
          }
        >
          {label}
        </AppText>
        <AppText
          variant="bodyStrong"
          numberOfLines={1}
          style={{ color: '#fff7dc', fontSize: 15, marginTop: 1 }}
        >
          {account?.name ?? t('accounts.choose')}
        </AppText>
        {account && end ? <AppText style={small}>{balance}</AppText> : null}
      </View>
      {account && !end ? (
        <AppText
          variant="label"
          style={{ color: '#e0eee1', fontSize: 12.5, fontVariant: ['tabular-nums'] }}
        >
          {balance}
        </AppText>
      ) : null}
      {onPress ? <Icon name="down" color="#bcd6a7" size={16} /> : null}
    </Pressable>
  );
}

/** Small amber "Default" pill with a filled star (design .aDefault); stronger on a green card. */
export function DefaultBadge({ onHero }: { onHero?: boolean }) {
  const { t } = useI18n();
  const fg = onHero ? '#5c3608' : '#8a5410';
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: onHero ? '#ffca62' : '#fff2cd',
        borderRadius: 12,
        paddingVertical: 4,
        paddingHorizontal: 8,
      }}
    >
      <Icon name="star" color={fg} size={12} fill />
      <AppText style={{ fontSize: 10.5, lineHeight: 15, fontWeight: '700', color: fg }}>
        {t('accounts.default')}
      </AppText>
    </View>
  );
}

/** Half-round cut in the ticket, where its stub tears off. */
const notch = {
  position: 'absolute',
  left: 69,
  width: 14,
  height: 14,
  borderRadius: 7,
} as const;

/** A ticket: a coloured stub that tears off, then the details (design .acStub). */
export function TicketShell({
  color,
  stub,
  onPress,
  children,
}: {
  /** Of the stub. */
  color: string;
  stub: ReactNode;
  onPress: () => void;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        marginBottom: 12,
        borderRadius: 22,
        overflow: 'hidden',
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        boxShadow: '0 2px 10px #27473206, 0 0 0 1px #183c350b',
        ...sink(pressed),
      })}
    >
      <View
        style={{
          width: 76,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: color,
        }}
      >
        {stub}
      </View>
      <View style={{ position: 'absolute', left: 75, top: 0, bottom: 0 }}>
        <DashedLine vertical color={`${colors.onTint}33`} />
      </View>
      <View style={[notch, { top: -7, backgroundColor: colors.bg }]} />
      <View style={[notch, { bottom: -7, backgroundColor: colors.bg }]} />
      {children}
    </Pressable>
  );
}

/** A row as a ticket: its picture on a tinted stub, then its name, a line and an amount (design .aCard). */
export function Ticket({
  tint,
  stub,
  name,
  badge,
  sub,
  amount,
  currency,
  note,
  children,
  onPress,
}: {
  tint: Tint;
  stub: ReactNode;
  name: string;
  /** Beside the name (Default, Closed). */
  badge?: ReactNode;
  sub: string;
  amount: string;
  currency: string;
  /** Small text on the amount's line. */
  note?: string | null;
  /** Under the amount (progress to a target). */
  children?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <TicketShell color={colors.tints[tint].bg} stub={stub} onPress={onPress}>
      <View
        style={{
          flex: 1,
          minWidth: 0,
          paddingTop: 13,
          paddingBottom: 12,
          paddingLeft: 16,
          paddingRight: 15,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15.5, flexShrink: 1 }}>
            {name}
          </AppText>
          {badge}
        </View>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, marginTop: 2 }}>
          {sub}
        </AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            columnGap: 8,
            marginTop: 8,
          }}
        >
          <Amount text={amount} currency={currency} size={21} unit={11.5} color={colors.ink} />
          {note ? (
            <AppText variant="small" style={{ fontSize: 11.5 }}>
              {note}
            </AppText>
          ) : null}
        </View>
        {children}
      </View>
    </TicketShell>
  );
}

/** One account in a list (design .aCard). */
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
  const { icon, tint } = lookOf(account);
  const art = artOf(account);
  const allocated = Number(account.allocatedBalance ?? 0);
  const money = (v: number) => formatMoney(v, account.currency, lang, { hidden });
  return (
    <Ticket
      tint={tint}
      stub={
        art ? (
          <ArtGround tint={tint}>
            <AccountArt name={art} size={48} />
          </ArtGround>
        ) : (
          <Icon name={icon} color={colors.tints[tint].fg} size={27} />
        )
      }
      name={account.name}
      badge={account.isDefault ? <DefaultBadge /> : null}
      sub={kindLine(account, t)}
      amount={money(Number(account.currentBalance ?? 0))}
      currency={account.currency}
      note={
        allocated > 0 && !hidden
          ? t('accounts.allocated', {
              amount: money(allocated).slice(0, -account.currency.length - 1),
            })
          : null
      }
      onPress={onPress}
    />
  );
}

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

/** Round floating button above the tab bar (design .pAdd). */
export function Fab({
  label,
  onPress,
  icon = 'plus',
  plus,
  low,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** A small plus at the corner of the icon. */
  plus?: boolean;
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
        maxWidth: '80%',
        height: 56,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: pressed ? colors.greenPressed : colors.green,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        boxShadow: `0 4px 14px #0d332b38, 0 0 0 4px ${colors.bg}`,
        ...sink(pressed, 0.93),
      })}
    >
      <View>
        <Icon name={icon} color={colors.onGreen} size={plus ? 24 : 26} />
        {plus ? (
          <View
            style={{
              position: 'absolute',
              right: -9,
              bottom: -8,
              borderRadius: 8,
              backgroundColor: colors.green,
            }}
          >
            <Icon name="plus" color={colors.onGreen} size={15} strokeWidth={3} />
          </View>
        ) : null}
      </View>
      {/* Named: beside the tab bar's "+", a bare icon left people guessing what this one adds. */}
      <AppText
        variant="label"
        numberOfLines={1}
        style={{ flexShrink: 1, color: colors.onGreen, fontSize: 14.5 }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

/** One choice of a few, in a box with a check on the current one (design .aFilterChoice). */
export function ChoiceBox<K extends string>({
  items,
  value,
  label,
  desc,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  /** A smaller line under the label. */
  desc?: (k: K) => string | undefined;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((k, i) => (
        <Pressable
          key={k}
          accessibilityRole="radio"
          accessibilityState={{ checked: k === value }}
          onPress={() => {
            feel('tap');
            onChange(k);
          }}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 48,
            paddingVertical: 8,
            gap: 12,
            ...rowTint(pressed),
          })}
        >
          {i ? <DashedLine color={colors.line} /> : null}
          <View style={{ flex: 1 }}>
            <AppText tone="ink" style={{ fontSize: 14, fontWeight: '600' }}>
              {label(k)}
            </AppText>
            {desc?.(k) ? (
              <AppText variant="small" style={{ fontSize: 12, marginTop: 1 }}>
                {desc(k)}
              </AppText>
            ) : null}
          </View>
          {k === value ? <Icon name="check" color={colors.credit} size={18} /> : null}
        </Pressable>
      ))}
    </Panel>
  );
}

/** Sheet to choose one of the accounts, or add another (design picker()). */
export function AccountPicker({
  visible,
  title,
  accounts,
  selected,
  locked,
  amountOf,
  subOf,
  onPick,
  onClose,
}: {
  visible: boolean;
  title: string;
  accounts: Account[];
  selected?: string;
  /** Why an account cannot be chosen now, if so. */
  locked?: (a: Account) => string | null;
  /** What each account can give here; its balance when left out. */
  amountOf?: (a: Account) => number;
  /** The line under the name; the account's type when left out. */
  subOf?: (a: Account) => string;
  onPick: (a: Account) => void;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      {accounts.length ? (
        <Panel style={{ paddingHorizontal: 13, borderRadius: 22 }}>
          {accounts.map((a, i) => {
            const why = locked?.(a);
            const on = a.id === selected;
            return (
              <Pressable
                key={a.id}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: !!why }}
                disabled={!!why}
                onPress={() => onPick(a)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  minHeight: 66,
                  paddingVertical: 10,
                  ...rowTint(pressed),
                })}
              >
                {i ? <DashedLine color={colors.line} /> : null}
                <View style={{ opacity: why ? 0.55 : 1 }}>
                  <AccountStamp account={a} size={38} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <AppText
                    variant="bodyStrong"
                    tone={why ? 'muted' : 'ink'}
                    numberOfLines={1}
                    style={{ fontSize: 14 }}
                  >
                    {a.name}
                  </AppText>
                  <AppText variant="small" style={{ fontSize: 12, marginTop: 2 }}>
                    {why ?? subOf?.(a) ?? kindLine(a, t)}
                  </AppText>
                </View>
                <AppText
                  variant="label"
                  tone={why ? 'muted' : 'ink'}
                  style={{ fontSize: 13, fontVariant: ['tabular-nums'] }}
                >
                  {formatMoney(amountOf?.(a) ?? Number(a.currentBalance ?? 0), a.currency, lang, {
                    hidden,
                  })}
                </AppText>
                <Icon
                  name={why ? 'lock' : on ? 'check' : 'next'}
                  color={on && !why ? colors.credit : colors.muted}
                  size={17}
                />
              </Pressable>
            );
          })}
        </Panel>
      ) : (
        <EmptyState art="jar" title={t('accounts.noOtherTitle')} text={t('accounts.noOtherText')} />
      )}
      <View style={{ marginTop: 14 }}>
        <Button
          kind="link"
          label={t('accounts.addAnother')}
          onPress={() => {
            onClose();
            router.push('/accounts/new');
          }}
        />
      </View>
    </BottomSheet>
  );
}

/** End of an account task (design success()): picture, what happened, the figures and the way on. */
export function Outcome({
  id,
  art,
  title,
  text,
  children,
}: {
  /** The account "View account" opens. */
  id: string;
  art: ReactNode;
  title: string;
  text: string;
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Screen
      footer={
        <View style={{ gap: 6 }}>
          <Button
            label={t('accounts.view')}
            onPress={() => router.dismissTo({ pathname: '/accounts/[id]', params: { id } })}
          />
          <Button
            kind="link"
            label={t('accounts.allAccounts')}
            onPress={() => {
              setMoneyTab('accounts');
              router.dismissTo('/accounts');
            }}
          />
        </View>
      }
    >
      <View style={{ paddingTop: 30, paddingBottom: 18 }}>
        {art}
        <Title center text={title} />
        <AppText center style={{ marginTop: 14 }}>
          {text}
        </AppText>
      </View>
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>{children}</Panel>
    </Screen>
  );
}

/** One-choice pills, side by side from the left (design .pChips). */
export function Chips<K extends string>({
  items,
  value,
  label,
  line,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  /** On one line, inside a row that scrolls sideways. */
  line?: boolean;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: line ? 'nowrap' : 'wrap', gap: 7 }}>
      {items.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              feel('tap');
              onChange(k);
            }}
            style={({ pressed }) => ({
              paddingHorizontal: 14,
              height: 35,
              borderRadius: 19,
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: on ? colors.green : colors.line,
              backgroundColor: on ? colors.green : colors.paper,
              ...sink(pressed, 0.93),
            })}
          >
            <AppText
              variant="label"
              numberOfLines={1}
              style={{ fontSize: 12.5, color: on ? colors.onGreen : colors.ink }}
            >
              {label(k)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const MONEY_TABS = ['accounts', 'funds', 'shared'] as const satisfies readonly MoneyTab[];

/** Accounts / Funds / Shared funds (design moneyTabs). */
export function MoneyTabs({ value }: { value: MoneyTab }) {
  const { t } = useI18n();
  return (
    <View style={{ marginTop: 15, marginBottom: 4 }}>
      <Segment
        items={MONEY_TABS}
        value={value}
        label={(k) => t(`accounts.tabs.${k}`)}
        onChange={setMoneyTab}
      />
    </View>
  );
}

const PICKED = '#f4a83f';

/** Round colour choice of the appearance sheets (design .aSwatches): an amber ring when chosen. */
export function Swatch({ tint, on, onPress }: { tint: Tint; on: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={tint}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: colors.tints[tint].bg,
        boxShadow: on ? `0 0 0 3px ${colors.bg}, 0 0 0 5px ${PICKED}` : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        ...sink(pressed, 0.93),
      })}
    >
      {on ? <Icon name="check" color={colors.tints[tint].fg} size={20} /> : null}
    </Pressable>
  );
}

/** Row of colours to choose from (design .oPalette): the chosen one is ringed and checked. */
export function ColorDots<K extends string>({
  colors,
  label,
  value,
  onChange,
}: {
  colors: Record<K, string>;
  label: (key: K) => string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      {(Object.entries(colors) as [K, string][]).map(([key, hex]) => (
        <Pressable
          key={key}
          accessibilityRole="radio"
          accessibilityLabel={label(key)}
          accessibilityState={{ checked: value === hex }}
          onPress={() => onChange(hex)}
          style={({ pressed }) => ({
            width: 47,
            height: 47,
            borderRadius: 24,
            borderWidth: 2,
            borderColor: value === hex ? hex : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            ...sink(pressed, 0.93),
          })}
        >
          <View
            style={{
              width: 37,
              height: 37,
              borderRadius: 19,
              backgroundColor: hex,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {value === hex ? <Icon name="check" color="#ffffff" size={19} /> : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

/** Icon choice of the appearance sheets (design .oIcons); `picture` is drawn in place of the icon. */
export function IconChoice({
  name,
  picture,
  on,
  onPress,
}: {
  name: IconName;
  picture?: ReactNode;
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
      style={({ pressed }) => ({
        flexGrow: 1,
        flexBasis: '20%',
        height: 57,
        borderRadius: 17,
        borderWidth: on ? 0 : 1,
        borderColor: colors.line,
        backgroundColor: on ? '#fff2cd' : colors.paper,
        boxShadow: on ? `0 0 0 2px ${PICKED}` : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        ...sink(pressed, 0.93),
      })}
    >
      {picture ?? <Icon name={name} color={on ? '#174c3c' : colors.ink} size={23} />}
    </Pressable>
  );
}
