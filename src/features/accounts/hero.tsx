import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Account } from '@/api';
import { HeroArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, DashedLine, fade, sink } from '@/components/ui';
import type { FundPart } from '@/features/funds';
import { HelpDot } from '@/features/help/dot';
import { setHomePrefs } from '@/features/home';
import { Amount, STITCH } from '@/features/home/ui';
import { HeroPanel } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { kindLine, sumBalances } from './index';
import { AccountDisc, DefaultBadge } from './ui';

/** Light text on the money card. */
export const onCard = { soft: '#d7e8df', strong: '#ffffff' };
const CARD_LINE = '#ffffff3d';

/** Stitched green balance card of My money (design .aBalance). */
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

/** Whose balance a card shows: its picture, name and kind, opening its information (design .aWho). */
export function HeroWho({
  mark,
  name,
  sub,
  hint,
  onPress,
}: {
  mark: ReactNode;
  name: string;
  sub: string;
  hint?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityHint={hint}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 15,
        ...sink(pressed),
      })}
    >
      {mark}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ color: '#fff7dc', fontSize: 17 }}>
          {name}
        </AppText>
        <AppText
          variant="small"
          numberOfLines={1}
          style={{ color: '#bcd6a7', fontSize: 12, marginTop: 2 }}
        >
          {sub}
        </AppText>
      </View>
      {onPress ? <Icon name="next" color="#bcd6a7" size={16} /> : null}
    </Pressable>
  );
}

/** What the amount is, with the switch that hides amounts, and a word on the right (design .aTop). */
export function HeroTop({
  label,
  hidden,
  right,
  ruled,
}: {
  label: string;
  hidden: boolean;
  right?: ReactNode;
  /** Under a HeroWho. */
  ruled?: boolean;
}) {
  const { t } = useI18n();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        paddingTop: ruled ? 14 : 0,
      }}
    >
      {ruled ? <DashedLine color={CARD_LINE} /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(hidden ? 'accounts.showBalances' : 'accounts.hideBalances')}
        onPress={() => setHomePrefs({ hideBalances: !hidden })}
        hitSlop={10}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          ...fade(pressed),
        })}
      >
        <AppText variant="label" style={{ color: '#e0eee1', fontSize: 13 }}>
          {label}
        </AppText>
        <Icon name={hidden ? 'hide' : 'eye'} color="#e0eee1" size={18} />
      </Pressable>
      {typeof right === 'string' ? (
        <AppText variant="label" style={{ color: '#e0eee1', fontSize: 12 }}>
          {right}
        </AppText>
      ) : (
        right
      )}
    </View>
  );
}

/** Small tile with one figure of the balance (design .aLegend). */
export function HeroTile({
  label,
  text,
  currency,
  dot,
  mark,
}: {
  label: string;
  text: string;
  currency: string;
  /** Beside the label: a HelpDot. */
  mark?: ReactNode;
  /** The colour this figure has in the bar above. */
  dot?: string;
}) {
  return (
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
        {dot ? (
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot }} />
        ) : null}
        <AppText
          numberOfLines={1}
          style={{ flexShrink: 1, color: '#f1f6e9', fontSize: 12, lineHeight: 17 }}
        >
          {label}
        </AppText>
        {mark}
      </View>
      <View style={{ marginTop: 3 }}>
        <Amount text={text} currency={currency} size={16} unit={10} color={onCard.strong} />
      </View>
    </View>
  );
}

/** Shares of a total side by side; what no part takes stays faint (design .aBar). */
export function HeroBar({
  parts,
  rest,
}: {
  parts: { id: string; color: string; amount: number }[];
  rest: number;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 3, height: 11, marginTop: 14, marginBottom: 13 }}>
      {parts.map((p) => (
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
      {rest > 0 ? (
        <View
          style={{ flexGrow: rest, flexBasis: 0, borderRadius: 6, backgroundColor: '#ffffff2b' }}
        />
      ) : null}
    </View>
  );
}

/** What is behind the balance, opened by a link at the foot of the card (design .aExpand, .aParts). */
export function HeroMore({
  view,
  hide,
  title,
  children,
}: {
  /** The link's texts, closed and open. */
  view: string;
  hide: string;
  title?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {open ? (
        <View style={{ marginTop: 14, paddingTop: 13, gap: 11 }}>
          <DashedLine color={CARD_LINE} />
          {title ? (
            <AppText style={{ color: '#d3e5d7', fontSize: 12, lineHeight: 17 }}>{title}</AppText>
          ) : null}
          {children}
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        hitSlop={8}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 7,
          marginTop: 14,
          marginBottom: -4,
          paddingTop: 12,
          ...fade(pressed),
        })}
      >
        <DashedLine color={CARD_LINE} />
        <AppText variant="label" style={{ color: onCard.strong, fontSize: 13 }}>
          {open ? hide : view}
        </AppText>
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="down" color={onCard.strong} size={16} />
        </View>
      </Pressable>
    </>
  );
}

/** One plain line of the breakdown: name and amount (design .sfBreakdown div). */
export function HeroLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}>
      <AppText numberOfLines={1} style={{ flexShrink: 1, fontSize: 13, color: '#e8f3e9' }}>
        {label}
      </AppText>
      <AppText variant="label" style={{ fontSize: 13, color: onCard.strong }}>
        {value}
      </AppText>
    </View>
  );
}

/** One share of the balance: mark, name, amount and its bar (design .aPart). */
export function HeroShare({
  mark,
  name,
  amount,
  share,
  color,
  digits = 0,
  onPress,
}: {
  mark: ReactNode;
  name: string;
  amount: string;
  /** 0 to 1. */
  share: number;
  color: string;
  digits?: number;
  onPress?: () => void;
}) {
  const { lang } = useI18n();
  const text = { color: onCard.strong, fontSize: 13 };
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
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
        {mark}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 11 }}>
          <AppText variant="label" numberOfLines={1} style={{ ...text, flexShrink: 1 }}>
            {name}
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
                backgroundColor: color,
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
            {new Intl.NumberFormat(lang, {
              style: 'percent',
              maximumFractionDigits: digits,
            }).format(share)}
          </AppText>
        </View>
      </View>
    </Pressable>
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
  const [all, setAll] = useState(false);
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });
  const total = sumBalances(accounts);
  const used = accounts.reduce((n, a) => n + Number(a.allocatedBalance ?? 0), 0);
  const have = used > 0 && !hidden;
  const [one] = accounts;
  const held = parts.reduce((n, x) => n + x.amount, 0);
  return (
    <MoneyCard>
      {single ? (
        <HeroWho
          mark={<AccountDisc account={one} />}
          name={one.name}
          sub={kindLine(one, t)}
          hint={t('accounts.info')}
          onPress={() => router.push({ pathname: '/accounts/info', params: { id: one.id } })}
        />
      ) : total < 1e9 ? (
        <HeroArt name="accounts" />
      ) : null}
      <HeroTop
        label={t(single ? 'accounts.accountBalance' : 'accounts.total')}
        hidden={hidden}
        ruled={single}
        right={
          single
            ? one.isDefault && <DefaultBadge onHero />
            : accounts.length === 1
              ? t('accounts.countOne')
              : t('accounts.countMany', { count: accounts.length })
        }
      />
      <View style={{ marginTop: 6, paddingRight: single ? 0 : 62 }}>
        <Amount text={money(total)} currency={currency} size={34} unit={14} color={onCard.strong} />
      </View>
      {have ? (
        <>
          <HeroBar
            parts={parts.length ? parts : [{ id: 'all', color: '#86e2b5', amount: used }]}
            rest={total - used}
          />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <HeroTile
              label={t('accounts.allocatedLabel')}
              text={money(used)}
              currency={currency}
              dot="#86e2b5"
            />
            <HeroTile
              label={t('funds.unallocated')}
              text={money(total - used)}
              currency={currency}
              dot="#ffffff69"
              mark={<HelpDot topic="unallocated" color="#f1f6e9" size={14} />}
            />
          </View>
        </>
      ) : null}
      {have && parts.length ? (
        <HeroMore
          view={t('accounts.viewFunds')}
          hide={t('accounts.hideFunds')}
          title={t('accounts.share')}
        >
          {(all ? parts : parts.slice(0, 5)).map((p) => (
            <HeroShare
              key={p.id}
              mark={<Icon name={p.icon} color={p.color} size={17} />}
              name={p.name}
              amount={money(p.amount)}
              share={p.amount / held}
              color={p.color}
              digits={1}
              onPress={() => router.push({ pathname: '/funds/[id]', params: { id: p.id } })}
            />
          ))}
          {parts.length > 5 ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => setAll(!all)}
              hitSlop={8}
              style={({ pressed }) => ({
                alignSelf: 'center',
                paddingVertical: 4,
                ...fade(pressed),
              })}
            >
              <AppText variant="label" style={{ color: onCard.strong, fontSize: 12 }}>
                {all ? t('accounts.topFive') : t('accounts.allParts', { count: parts.length })}
              </AppText>
            </Pressable>
          ) : null}
        </HeroMore>
      ) : null}
    </MoneyCard>
  );
}
