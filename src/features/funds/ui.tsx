import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import type { Account, Fund, Transaction } from '@/api';
import { FundArt, type FundArtName } from '@/art';
import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { lookOf as accountLook } from '@/features/accounts';
import { MoneyCard, onCard } from '@/features/accounts/ui';
import { setHomePrefs, type Tint, txLook } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { Trail } from '@/features/labels/ui';
import { PersonAvatar } from '@/features/people/ui';
import { EntryRow } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { balanceOf, goalOf, goalPercent, lookOf } from './index';

/** The icons of the six fund types are drawn as 3D art (design fundArt). */
const ART: Partial<Record<string, FundArtName>> = {
  wallet: 'personal',
  shield: 'restricted',
  folder: 'project',
  plane: 'travel',
  bag: 'business',
  star: 'custom',
};

/** A fund's token (design mark()): its tint, with the type's art or its icon. */
export function FundMark({
  fund,
  size = 42,
}: {
  fund: Pick<Fund, 'type' | 'icon' | 'color'>;
  size?: number;
}) {
  const { colors } = useTheme();
  const look = lookOf(fund);
  const art = ART[look.icon];
  if (!art) return <Token icon={look.icon} tint={look.tint} size={size} />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.35,
        backgroundColor: colors.tints[look.tint].bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <FundArt name={art} size={size * 0.82} />
    </View>
  );
}

/** "1 account" / "3 accounts". */
export function useCountText() {
  const { t } = useI18n();
  return (n: number) => (n === 1 ? t('accounts.countOne') : t('accounts.countMany', { count: n }));
}

/** Savings progress (design .fProgress): bar, "45% of 500,000 XAF", and what is left in detail. */
export function Progress({
  fund,
  currency,
  hidden,
  detail,
  onCard: light,
}: {
  fund: Fund;
  currency: string;
  hidden: boolean;
  /** Adds the amount left and the target date. */
  detail?: boolean;
  /** On the dark money card. */
  onCard?: boolean;
}) {
  const { t, lang } = useI18n();
  const goal = goalOf(fund);
  if (!goal || hidden) return null;
  const balance = balanceOf(fund);
  const pct = goalPercent(balance, goal);
  const money = (v: number) => formatMoney(v, currency, lang);
  const text = {
    fontSize: 11.5,
    fontWeight: '600' as const,
    ...(light ? { color: '#ecf9ed' } : {}),
  };
  return (
    <View style={{ marginTop: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            flex: 1,
            height: 6,
            borderRadius: 6,
            overflow: 'hidden',
            backgroundColor: light ? '#ffffff33' : '#dfebe4',
          }}
        >
          <View
            style={{
              width: `${pct}%`,
              height: 6,
              borderRadius: 6,
              backgroundColor: light ? '#ffc965' : '#398468',
            }}
          />
        </View>
        <AppText variant="small" style={text}>
          {pct === 100 ? t('funds.reached') : t('funds.percentOf', { pct, amount: money(goal) })}
        </AppText>
      </View>
      {detail ? (
        <AppText variant="small" style={{ ...text, marginTop: 7 }}>
          {[
            pct === 100 ? t('funds.wellSaved') : t('funds.left', { amount: money(goal - balance) }),
            fund.goalDate ? formatDate(fund.goalDate, lang, 'medium') : null,
          ]
            .filter(Boolean)
            .join(' · ')}
        </AppText>
      ) : null}
    </View>
  );
}

/** One fund in a list (design .aCard in funds): mark, name, default star, accounts, balance, progress. */
export function FundCard({
  fund,
  currency,
  hidden,
  onPress,
}: {
  fund: Fund;
  currency: string;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const count = useCountText();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: colors.line,
        paddingVertical: 10,
        paddingHorizontal: 13,
        marginBottom: 9,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
        <FundMark fund={fund} />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <AppText
              tone="ink"
              numberOfLines={1}
              style={{ fontSize: 14, fontWeight: '700', letterSpacing: -0.3, flexShrink: 1 }}
            >
              {fund.name}
            </AppText>
            {fund.isDefault ? <DefaultStar /> : null}
          </View>
          <AppText variant="small" style={{ fontSize: 12, marginTop: 3 }}>
            {fund.accountCount
              ? count(fund.accountCount)
              : t(fund.archivedAt ? 'funds.archivedOne' : 'funds.noMoney')}
          </AppText>
        </View>
        <AppText
          tone="ink"
          numberOfLines={1}
          style={{
            fontSize: 16,
            fontWeight: '700',
            letterSpacing: -0.55,
            fontVariant: ['tabular-nums'],
          }}
        >
          {formatMoney(balanceOf(fund), currency, lang, { hidden })}
        </AppText>
        <Icon name="next" color={colors.muted} size={15} />
      </View>
      <Progress fund={fund} currency={currency} hidden={hidden} />
    </Pressable>
  );
}

/** Round green star next to the default fund's name (design .fName .aDefault). */
export function DefaultStar() {
  const { t } = useI18n();
  return (
    <View
      accessibilityLabel={t('accounts.default')}
      style={{ backgroundColor: '#e5f3e5', borderRadius: 12, padding: 4 }}
    >
      <Icon name="star" color="#205840" size={11} fill />
    </View>
  );
}

export type HeroPart = { account: Account; amount: number };

/**
 * Dark money card of the funds pages (design hero()): label with the hide switch, a count, the
 * amount, then `children` (allocation bar or savings progress) and an expandable `breakdown`.
 */
export function FundHero({
  label,
  count,
  amount,
  currency,
  hidden,
  breakdown,
  toggle,
  children,
}: {
  label: string;
  count: string;
  amount: number;
  currency: string;
  hidden: boolean;
  /** Shown under "View breakdown"; null hides the switch. */
  breakdown?: ReactNode;
  /** The switch's texts when closed and open; account breakdown by default. */
  toggle?: [string, string];
  children?: ReactNode;
}) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const [view, hide] = toggle ?? [t('funds.viewBreakdown'), t('funds.hideBreakdown')];
  return (
    <MoneyCard>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(hidden ? 'accounts.showBalances' : 'accounts.hideBalances')}
          onPress={() => setHomePrefs({ hideBalances: !hidden })}
          hitSlop={10}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 }}
        >
          <AppText variant="label" style={{ color: onCard.soft }}>
            {label}
          </AppText>
          <Icon name={hidden ? 'hide' : 'eye'} color={onCard.soft} size={17} />
        </Pressable>
        <AppText variant="small" style={{ color: onCard.soft }}>
          {count}
        </AppText>
      </View>
      <AppText
        variant="display"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.4}
        style={{ color: onCard.strong, fontSize: 33, lineHeight: 43, marginTop: 6 }}
      >
        {formatMoney(amount, currency, lang, { hidden })}
      </AppText>
      {hidden ? null : children}
      {!hidden && breakdown ? (
        <>
          {open ? <View style={{ marginTop: 16, gap: 12 }}>{breakdown}</View> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen(!open)}
            hitSlop={8}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginTop: 16,
            }}
          >
            <AppText variant="label" style={{ color: onCard.soft }}>
              {open ? hide : view}
            </AppText>
            <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
              <Icon name="down" color={onCard.soft} size={16} />
            </View>
          </Pressable>
        </>
      ) : null}
    </MoneyCard>
  );
}

/** The accounts behind a fund balance, with their share (FundHero breakdown); null when empty. */
export function accountParts(parts: HeroPart[], title: string, currency: string) {
  const total = parts.reduce((s, p) => s + p.amount, 0);
  return total > 0 ? <AccountParts parts={parts} title={title} currency={currency} /> : null;
}

function AccountParts({
  parts,
  title,
  currency,
}: {
  parts: HeroPart[];
  title: string;
  currency: string;
}) {
  const { lang } = useI18n();
  const total = parts.reduce((s, p) => s + p.amount, 0);
  return (
    <>
      <AppText variant="label" style={{ color: onCard.soft }}>
        {title}
      </AppText>
      {parts.map(({ account, amount: v }) => (
        <Pressable
          key={account.id}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: account.id } })}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}
        >
          <Token {...accountLook(account)} size={29} iconSize={15} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 9 }}>
              <AppText
                variant="label"
                numberOfLines={1}
                style={{ color: onCard.strong, flexShrink: 1 }}
              >
                {account.name}
              </AppText>
              <AppText variant="label" style={{ color: onCard.strong }}>
                {formatMoney(v, currency, lang)}
              </AppText>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: 5,
                  overflow: 'hidden',
                  backgroundColor: '#ffffff33',
                }}
              >
                <View
                  style={{
                    width: `${(100 * v) / total}%`,
                    height: 5,
                    borderRadius: 5,
                    backgroundColor: '#ffc565',
                  }}
                />
              </View>
              <AppText variant="small" style={{ color: onCard.soft, fontSize: 11 }}>
                {Math.round((100 * v) / total)}%
              </AppText>
            </View>
          </View>
        </Pressable>
      ))}
    </>
  );
}

export function Preview({ fund }: { fund: Pick<Fund, 'type' | 'icon' | 'color' | 'name'> }) {
  return (
    <View style={{ alignItems: 'center', gap: 9, marginTop: 10, marginBottom: 6 }}>
      <FundMark fund={fund} size={60} />
      <AppText variant="bodyStrong" center numberOfLines={1}>
        {fund.name}
      </AppText>
    </View>
  );
}

/** Mark, name and an amount on one line (design .aStatement in funds). */
export function FundLine({
  fund,
  amount,
  sub,
  onPress,
}: {
  fund: Pick<Fund, 'type' | 'icon' | 'color' | 'name'>;
  amount?: string;
  sub?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        backgroundColor: colors.paper,
        borderRadius: 18,
        minHeight: 64,
        paddingVertical: 10,
        paddingHorizontal: 13,
        marginTop: 8,
      }}
    >
      <FundMark fund={fund} size={39} />
      <View style={{ flex: 1 }}>
        <AppText
          tone="ink"
          numberOfLines={1}
          style={{ fontSize: 14, fontWeight: '700', letterSpacing: -0.3 }}
        >
          {fund.name}
        </AppText>
        {sub ? (
          <AppText variant="small" style={{ fontSize: 12, marginTop: 1 }}>
            {sub}
          </AppText>
        ) : null}
      </View>
      {amount ? (
        <AppText tone="ink" style={{ fontSize: 17, fontWeight: '700', letterSpacing: -0.55 }}>
          {amount}
        </AppText>
      ) : null}
      {onPress ? <Icon name="next" color={colors.muted} size={17} /> : null}
    </Pressable>
  );
}

/** A fund's entries, seen from the fund: money in is green (design history()). */
export function FundRows({
  items,
  hidden,
  trail,
}: {
  items: Transaction[];
  hidden: boolean;
  /** Category and tags under each row (the statement shows them, the fund page does not). */
  trail?: boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((tx, i) => {
        const look = txLook(tx, t);
        // Seen from the fund a transfer leg leaves it; the account view calls that neutral.
        const sign = tx.type === 'transfer' || tx.type === 'expense' ? -1 : look.sign || 1;
        const person = tx.people?.[0];
        const tint: Tint = tx.isReversed ? 'stone' : sign > 0 ? 'mint' : 'gold';
        return (
          <EntryRow
            key={tx.id}
            first={i === 0}
            icon={sign > 0 ? 'incoming' : 'outgoing'}
            tint={tint}
            mark={person ? <PersonAvatar person={person} size={39} /> : undefined}
            title={look.title || t('tx.entry')}
            sub={[
              formatDate(tx.date, lang, 'short'),
              tx.isReversed ? t('accounts.reversed') : tx.account?.name,
            ]
              .filter(Boolean)
              .join(' · ')}
            value={formatMoney(Math.abs(Number(tx.amount)) * sign, tx.currency, lang, {
              hidden,
              signed: true,
            })}
            positive={sign > 0}
            dim={tx.isReversed}
            trail={trail ? <Trail category={tx.category} tags={tx.tags} /> : undefined}
            top={trail && !!tx.tags?.length}
            onPress={() => router.push({ pathname: '/transactions/[id]', params: { id: tx.id } })}
          />
        );
      })}
    </Panel>
  );
}
