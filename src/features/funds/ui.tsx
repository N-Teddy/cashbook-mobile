import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Account, Fund, Transaction } from '@/api';
import { AccountArt, FundArt, type Glyph, HeroArt, isFundArt, StandArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText } from '@/components/ui';
import { lookOf as accountLook } from '@/features/accounts';
import { HeroMore, HeroShare, HeroTop, HeroWho, MoneyCard, onCard } from '@/features/accounts/hero';
import { ArtGround, DefaultBadge, artOf as pictureOf, Ticket } from '@/features/accounts/ui';
import { txLook } from '@/features/home';
import { Amount, type EntryLook, Token } from '@/features/home/ui';
import { PersonAvatar } from '@/features/people/ui';
import { Ring } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { balanceOf, goalOf, goalPercent, lookOf } from './index';

type Look = Pick<Fund, 'type' | 'icon' | 'color'>;

/** A fund's picture on its tint, or the icon chosen for it (design mark()). `square`: inside a field. */
export function FundMark({
  fund,
  size = 42,
  square,
}: {
  fund: Look;
  size?: number;
  square?: boolean;
}) {
  const { colors } = useTheme();
  const { icon, tint } = lookOf(fund);
  if (!isFundArt(icon)) return <Token icon={icon} tint={tint} size={size} round={!square} />;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: square ? size * 0.35 : size / 2,
        backgroundColor: colors.art[tint],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <FundArt name={icon} size={size * (square ? 0.82 : 0.68)} />
    </View>
  );
}

/** The same picture on a pale disc, for the green cards (design pic()). */
export function FundDisc({ fund, size = 52 }: { fund: Look; size?: number }) {
  const { icon } = lookOf(fund);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#e3eddb',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {isFundArt(icon) ? (
        <FundArt name={icon} size={size - 10} />
      ) : (
        <Icon name={icon} color="#174c3c" size={size / 2} />
      )}
    </View>
  );
}

/** The fund on the stage with a coin saying what happened to its money (design scene()). */
export function FundScene({ fund, glyph }: { fund: Look; glyph: Glyph }) {
  const { icon } = lookOf(fund);
  return (
    <StandArt glyph={glyph}>
      {isFundArt(icon) ? (
        <FundArt name={icon} size={108} />
      ) : (
        <View
          style={{
            width: 86,
            height: 86,
            margin: 11,
            borderRadius: 43,
            backgroundColor: '#1f6049',
            boxShadow: '0 4px 0 #0d392e',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} color="#fff7dc" size={46} />
        </View>
      )}
    </StandArt>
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
    <View style={{ marginTop: light ? 12 : 9 }}>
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

/** One fund in a list, as a ticket (design cards()). */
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
  const { icon, tint } = lookOf(fund);
  return (
    <Ticket
      tint={tint}
      stub={
        isFundArt(icon) ? (
          <ArtGround tint={tint}>
            <FundArt name={icon} size={48} />
          </ArtGround>
        ) : (
          <Icon name={icon} color={colors.tints[tint].fg} size={27} />
        )
      }
      name={fund.name}
      badge={fund.isDefault ? <DefaultBadge /> : null}
      sub={
        fund.accountCount
          ? count(fund.accountCount)
          : t(fund.archivedAt ? 'funds.archivedOne' : 'funds.noMoney')
      }
      amount={formatMoney(balanceOf(fund), currency, lang, { hidden })}
      currency={currency}
      onPress={onPress}
    >
      <Progress fund={fund} currency={currency} hidden={hidden} />
    </Ticket>
  );
}

export type HeroPart = { account: Account; amount: number };

/**
 * Green balance card of the funds pages (design hero()): `who` it is about, the amount, then
 * `children` (bar, tiles or progress) and what is behind it.
 */
export function FundHero({
  who,
  art,
  label,
  count,
  amount,
  currency,
  hidden,
  more,
  children,
}: {
  who?: { mark: ReactNode; name: string; sub: string; hint?: string; onPress?: () => void };
  /** Picture at the right, on the overviews. */
  art?: 'funds' | 'shared';
  label: string;
  count: ReactNode;
  amount: number;
  currency: string;
  hidden: boolean;
  /** Opened by the link at the foot of the card; null when there is nothing behind the balance. */
  more?: { view: string; hide: string; title?: string; rows: ReactNode } | null;
  children?: ReactNode;
}) {
  const { lang } = useI18n();
  const pictured = art && amount < 1e9;
  return (
    <MoneyCard>
      {who ? <HeroWho {...who} /> : null}
      {pictured ? <HeroArt name={art} /> : null}
      <HeroTop label={label} hidden={hidden} right={count} ruled={!!who} />
      <View style={{ marginTop: 6, paddingRight: pictured ? 62 : 0 }}>
        <Amount
          text={formatMoney(amount, currency, lang, { hidden })}
          currency={currency}
          size={34}
          unit={17}
          color={onCard.strong}
        />
      </View>
      {hidden ? null : children}
      {!hidden && more ? (
        <HeroMore view={more.view} hide={more.hide} title={more.title}>
          {more.rows}
        </HeroMore>
      ) : null}
    </MoneyCard>
  );
}

/** The accounts behind a fund balance with their share, for FundHero; null when they hold nothing. */
export function useAccountParts() {
  const { t, lang } = useI18n();
  return (parts: HeroPart[], title: string, currency: string) => {
    const total = parts.reduce((s, p) => s + p.amount, 0);
    if (total <= 0) return null;
    return {
      view: t('funds.viewBreakdown'),
      hide: t('funds.hideBreakdown'),
      title,
      rows: parts.map(({ account, amount }) => {
        const art = pictureOf(account);
        return (
          <HeroShare
            key={account.id}
            mark={
              art ? (
                <AccountArt name={art} size={29} />
              ) : (
                <Icon name={accountLook(account).icon} color="#ffffff" size={17} />
              )
            }
            name={account.name}
            amount={formatMoney(amount, currency, lang)}
            share={amount / total}
            color="#ffc565"
            onPress={() => router.push({ pathname: '/accounts/[id]', params: { id: account.id } })}
          />
        );
      }),
    };
  };
}

/** The fund being set up, ringed, with its name (design .aPreview). */
export function Preview({ fund }: { fund: Look & Pick<Fund, 'name'> }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 18, marginTop: 20, marginBottom: 26 }}>
      <Ring color={colors.hero.stitch} gap={5}>
        <FundMark fund={fund} size={84} />
      </Ring>
      <AppText variant="heading" center numberOfLines={1} style={{ fontSize: 20 }}>
        {fund.name}
      </AppText>
    </View>
  );
}

/** Mark, name and an amount on one line (design .aStatement in funds). */
export function FundLine({
  fund,
  mark,
  amount,
  currency,
  sub,
  onPress,
}: {
  fund: Look & Pick<Fund, 'name'>;
  /** In place of the fund's picture (a person of a shared fund). */
  mark?: ReactNode;
  amount?: string;
  currency?: string;
  sub?: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        borderRadius: 19,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        minHeight: 74,
        paddingVertical: 13,
        paddingHorizontal: 13,
        marginTop: 6,
      })}
    >
      {mark ?? <FundMark fund={fund} size={45} />}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15 }}>
          {fund.name}
        </AppText>
        {sub ? (
          <AppText variant="small" style={{ fontSize: 12, marginTop: 1 }}>
            {sub}
          </AppText>
        ) : null}
      </View>
      {amount ? (
        <View style={{ maxWidth: '50%' }}>
          <Amount text={amount} currency={currency ?? ''} size={17} unit={10} color={colors.ink} />
        </View>
      ) : null}
      {onPress ? <Icon name="next" color={colors.muted} size={17} /> : null}
    </Pressable>
  );
}

/** Names a fund's entries as seen from the fund: a transfer takes money out of it (design entries()). */
export const fundLook =
  (t: (k: TKey) => string): EntryLook =>
  (tx: Transaction) => {
    const look = txLook(tx, t);
    const sign = tx.type === 'transfer' || tx.type === 'expense' ? -1 : look.sign || 1;
    const person = tx.people?.[0];
    return {
      title: look.title || t('tx.entry'),
      sign,
      tint: tx.isReversed ? 'stone' : sign > 0 ? 'mint' : 'gold',
      icon:
        tx.type === 'expense'
          ? 'basket'
          : tx.type === 'transfer' || tx.linkedTransactionId
            ? 'swap'
            : 'coin',
      ...(person ? { mark: <PersonAvatar person={person} size={40} /> } : {}),
    };
  };
