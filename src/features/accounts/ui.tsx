import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Account } from '@/api';
import { AccountArt, StackArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  EmptyState,
  rowTint,
  Screen,
  sink,
  Title,
} from '@/components/ui';
import type { FundPart } from '@/features/funds';
import { type MoneyTab, setMoneyTab } from '@/features/funds/tab';
import { setHomePrefs, type Tint, useHomePrefs } from '@/features/home';
import { Amount, Panel, STITCH, Token } from '@/features/home/ui';
import { Segment } from '@/features/labels/ui';
import { ACCOUNT_KINDS } from '@/features/profiles';
import { DashedLine, HeroPanel } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { kindLine, lookOf, sumBalances } from './index';

type Look = Pick<Account, 'type' | 'icon' | 'color'>;
const artOf = (a: Look) => ACCOUNT_KINDS.find((k) => k.art === lookOf(a).icon)?.art;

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
        backgroundColor: colors.tints[tint].bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AccountArt name={art} size={size * 0.84} />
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

/** One account as a ticket: its picture on a tinted stub, then its name and balance (design .aCard). */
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
          backgroundColor: colors.tints[tint].bg,
        }}
      >
        {art ? (
          <AccountArt name={art} size={48} />
        ) : (
          <Icon name={icon} color={colors.tints[tint].fg} size={27} />
        )}
      </View>
      <View style={{ position: 'absolute', left: 75, top: 0, bottom: 0 }}>
        <DashedLine vertical color="#17392f33" />
      </View>
      <View style={[notch, { top: -7, backgroundColor: colors.bg }]} />
      <View style={[notch, { bottom: -7, backgroundColor: colors.bg }]} />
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
            {account.name}
          </AppText>
          {account.isDefault ? <DefaultBadge /> : null}
        </View>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, marginTop: 2 }}>
          {kindLine(account, t)}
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
          <Amount
            text={money(Number(account.currentBalance ?? 0))}
            currency={account.currency}
            size={21}
            unit={11.5}
            color={colors.ink}
          />
          {allocated > 0 && !hidden ? (
            <AppText variant="small" style={{ fontSize: 11.5 }}>
              {t('accounts.allocated', {
                amount: money(allocated).slice(0, -account.currency.length - 1),
              })}
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/** Light text on the money card. */
export const onCard = { soft: '#d7e8df', strong: '#ffffff' };
const CARD_LINE = '#ffffff3d';

/** Stitched green balance card (design .aBalance). */
export function MoneyCard({ children }: { children: ReactNode }) {
  return (
    <HeroPanel
      round={24}
      stitch={STITCH}
      style={{ paddingTop: 19, paddingHorizontal: 21, paddingBottom: 18 }}
    >
      {children}
    </HeroPanel>
  );
}

/**
 * What the accounts hold (design balanceCard()): the total, how much of it funds have set aside, and
 * which funds. `single`: one account, named on top and opening its information.
 */
export function BalanceHero({
  accounts,
  single,
  currency,
  parts,
  hidden,
}: {
  accounts: Account[];
  single?: boolean;
  currency: string;
  /** The funds holding this money; empty until they are loaded. */
  parts: FundPart[];
  hidden: boolean;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [all, setAll] = useState(false);
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const total = sumBalances(accounts);
  const used = accounts.reduce((n, a) => n + Number(a.allocatedBalance ?? 0), 0);
  const have = used > 0 && !hidden;
  const [one] = accounts;
  const segments = parts.length ? parts : [{ id: 'all', color: '#86e2b5', amount: used }];
  const legend = (name: string, value: number, color: string) => (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        paddingTop: 9,
        paddingHorizontal: 11,
        paddingBottom: 8,
        borderRadius: 14,
        backgroundColor: '#ffffff14',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
        <AppText numberOfLines={1} style={{ color: '#f1f6e9', fontSize: 12, lineHeight: 17 }}>
          {name}
        </AppText>
      </View>
      <View style={{ marginTop: 3 }}>
        <Amount text={money(value)} currency={currency} size={16} unit={10} color={onCard.strong} />
      </View>
    </View>
  );
  return (
    <MoneyCard>
      {single ? (
        <Pressable
          accessibilityRole="button"
          accessibilityHint={t('accounts.info')}
          onPress={() => router.push({ pathname: '/accounts/info', params: { id: one.id } })}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginBottom: 15,
            ...sink(pressed),
          })}
        >
          <AccountDisc account={one} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <AppText
              variant="bodyStrong"
              numberOfLines={1}
              style={{ color: '#fff7dc', fontSize: 17 }}
            >
              {one.name}
            </AppText>
            <AppText
              variant="small"
              numberOfLines={1}
              style={{ color: '#bcd6a7', fontSize: 12, marginTop: 2 }}
            >
              {kindLine(one, t)}
            </AppText>
          </View>
          <Icon name="next" color="#bcd6a7" size={16} />
        </Pressable>
      ) : total < 1e9 ? (
        <StackArt />
      ) : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          paddingTop: single ? 14 : 0,
        }}
      >
        {single ? <DashedLine color={CARD_LINE} /> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(hidden ? 'accounts.showBalances' : 'accounts.hideBalances')}
          onPress={() => setHomePrefs({ hideBalances: !hidden })}
          hitSlop={10}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
        >
          <AppText variant="label" style={{ color: '#e0eee1', fontSize: 13 }}>
            {t(single ? 'accounts.accountBalance' : 'accounts.total')}
          </AppText>
          <Icon name={hidden ? 'hide' : 'eye'} color="#e0eee1" size={18} />
        </Pressable>
        {single ? (
          one.isDefault && <DefaultBadge onHero />
        ) : (
          <AppText variant="label" style={{ color: '#e0eee1', fontSize: 12 }}>
            {accounts.length === 1
              ? t('accounts.countOne')
              : t('accounts.countMany', { count: accounts.length })}
          </AppText>
        )}
      </View>
      <View style={{ marginTop: 6, paddingRight: single ? 0 : 62 }}>
        <Amount text={money(total)} currency={currency} size={34} unit={14} color={onCard.strong} />
      </View>
      {have ? (
        <>
          <View
            style={{ flexDirection: 'row', gap: 3, height: 11, marginTop: 14, marginBottom: 13 }}
          >
            {segments.map((p) => (
              <View
                key={p.id}
                style={{
                  flexGrow: p.amount,
                  flexBasis: 0,
                  minWidth: 6,
                  borderRadius: 6,
                  backgroundColor: p.color,
                }}
              />
            ))}
            {total > used ? (
              <View
                style={{
                  flexGrow: total - used,
                  flexBasis: 0,
                  borderRadius: 6,
                  backgroundColor: '#ffffff2b',
                }}
              />
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {legend(t('accounts.allocatedLabel'), used, '#86e2b5')}
            {legend(t('funds.unallocated'), total - used, '#ffffff69')}
          </View>
        </>
      ) : null}
      {have && parts.length ? (
        <>
          {open ? (
            <View style={{ marginTop: 14, paddingTop: 13, gap: 11 }}>
              <DashedLine color={CARD_LINE} />
              <AppText style={{ color: '#d3e5d7', fontSize: 12, lineHeight: 17 }}>
                {t('accounts.share')}
              </AppText>
              {(all ? parts : parts.slice(0, 5)).map((p) => (
                <FundShare
                  key={p.id}
                  part={p}
                  share={p.amount / parts.reduce((n, x) => n + x.amount, 0)}
                  amount={money(p.amount)}
                />
              ))}
              {parts.length > 5 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setAll(!all)}
                  hitSlop={8}
                  style={{ alignSelf: 'center', paddingVertical: 4 }}
                >
                  <AppText variant="label" style={{ color: onCard.strong, fontSize: 12 }}>
                    {all ? t('accounts.topFive') : t('accounts.allParts', { count: parts.length })}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
            hitSlop={8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
              marginTop: 14,
              marginBottom: -4,
              paddingTop: 12,
            }}
          >
            <DashedLine color={CARD_LINE} />
            <AppText variant="label" style={{ color: onCard.strong, fontSize: 13 }}>
              {t(open ? 'accounts.hideFunds' : 'accounts.viewFunds')}
            </AppText>
            <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
              <Icon name="down" color={onCard.strong} size={16} />
            </View>
          </Pressable>
        </>
      ) : null}
    </MoneyCard>
  );
}

/** One fund's share of the money set aside (design .aPart); opens the fund. */
function FundShare({ part, share, amount }: { part: FundPart; share: number; amount: string }) {
  const { lang } = useI18n();
  const text = { color: onCard.strong, fontSize: 13 };
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/funds/[id]', params: { id: part.id } })}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        ...sink(pressed),
      })}
    >
      <View
        style={{
          width: 34,
          height: 34,
          borderRadius: 17,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff17',
        }}
      >
        <Icon name={part.icon} color={part.color} size={17} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 11 }}>
          <AppText variant="label" numberOfLines={1} style={{ ...text, flexShrink: 1 }}>
            {part.name}
          </AppText>
          <AppText variant="label" style={text}>
            {amount}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
          <View
            style={{
              flex: 1,
              height: 5,
              borderRadius: 8,
              overflow: 'hidden',
              backgroundColor: '#ffffff28',
            }}
          >
            <View
              style={{
                width: `${100 * share}%`,
                height: 5,
                borderRadius: 8,
                backgroundColor: part.color,
              }}
            />
          </View>
          <AppText
            style={{
              color: '#e6f1e9',
              fontSize: 11,
              lineHeight: 15,
              minWidth: 39,
              textAlign: 'right',
            }}
          >
            {new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 1 }).format(
              share,
            )}
          </AppText>
        </View>
      </View>
    </Pressable>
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
        width: 56,
        height: 56,
        borderRadius: 20,
        backgroundColor: pressed ? colors.greenPressed : colors.green,
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 4px 14px #0d332b38, 0 0 0 4px ${colors.bg}`,
        ...sink(pressed, 0.93),
      })}
    >
      <Icon name={icon} color={colors.onGreen} size={plus ? 24 : 26} />
      {plus ? (
        <View
          style={{
            position: 'absolute',
            right: 7,
            bottom: 8,
            borderRadius: 8,
            backgroundColor: colors.green,
          }}
        >
          <Icon name="plus" color={colors.onGreen} size={15} strokeWidth={3} />
        </View>
      ) : null}
    </Pressable>
  );
}

/** One choice of a few, in a box with a check on the current one (design .aFilterChoice). */
export function ChoiceBox<K extends string>({
  items,
  value,
  label,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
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
          onPress={() => onChange(k)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            minHeight: 48,
            ...rowTint(pressed),
          })}
        >
          {i ? <DashedLine color={colors.line} /> : null}
          <AppText tone="ink" style={{ fontSize: 14, fontWeight: '600' }}>
            {label(k)}
          </AppText>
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
  onPick,
  onClose,
}: {
  visible: boolean;
  title: string;
  accounts: Account[];
  selected?: string;
  /** Why an account cannot be chosen now, if so. */
  locked?: (a: Account) => string | null;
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
                    {why ?? kindLine(a, t)}
                  </AppText>
                </View>
                <AppText
                  variant="label"
                  tone={why ? 'muted' : 'ink'}
                  style={{ fontSize: 13, fontVariant: ['tabular-nums'] }}
                >
                  {formatMoney(Number(a.currentBalance ?? 0), a.currency, lang, { hidden })}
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
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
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
              height: 35,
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
      style={{
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: colors.tints[tint].bg,
        boxShadow: on ? `0 0 0 3px ${colors.bg}, 0 0 0 5px ${PICKED}` : undefined,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {on ? <Icon name="check" color={colors.tints[tint].fg} size={20} /> : null}
    </Pressable>
  );
}

/** Icon choice of the appearance sheets (design .oIcons); `art` shows account types as pictures. */
export function IconChoice({
  name,
  art,
  on,
  onPress,
}: {
  name: IconName;
  art?: boolean;
  on: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const picture = art && ACCOUNT_KINDS.find((k) => k.art === name)?.art;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={name}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      style={{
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
      }}
    >
      {picture ? (
        <AccountArt name={picture} size={38} />
      ) : (
        <Icon name={name} color={on ? '#174c3c' : colors.ink} size={23} />
      )}
    </Pressable>
  );
}
