import type { ComponentProps, ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Account, SharedEntry, SharedFund, Transaction } from '@/api';
import { FundArt, isFundArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, DashedLine, EmptyState, rowTint, sink } from '@/components/ui';
import { onCard } from '@/features/accounts/hero';
import { AccountStamp, ArtGround, Ticket } from '@/features/accounts/ui';
import { goalPercent, lookOf } from '@/features/funds';
import { FundDisc, FundScene } from '@/features/funds/ui';
import type { Tint } from '@/features/home';
import {
  type EntryLook,
  Panel,
  SectionLine,
  Token,
  TransactionDays,
  TransactionThread,
} from '@/features/home/ui';
import { LabelLines, type Labels } from '@/features/labels/fields';
import { Line, PersonAvatar } from '@/features/people/ui';
import { AccountHero, HeroFigure } from '@/features/profiles/ui';
import { Receipt } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import {
  type EntryKind,
  goalOf,
  isClosed,
  markOf,
  membersOf,
  raisedOf,
  type Who,
  whoOf,
} from './index';

/** Icon and tint of each entry kind (design types). */
export const KIND_LOOK: Record<
  EntryKind,
  { icon: 'incoming' | 'outgoing' | 'refund'; tint: Tint }
> = {
  contribution: { icon: 'incoming', tint: 'mint' },
  withdrawal: { icon: 'outgoing', tint: 'gold' },
  refund: { icon: 'refund', tint: 'lilac' },
};

export function useSharedText() {
  const { t } = useI18n();
  return {
    contributors: (n: number) =>
      n === 1 ? t('shared.contributorOne') : t('shared.contributorMany', { count: n }),
    contributions: (n: number) =>
      n === 1 ? t('shared.contributionOne') : t('shared.contributionMany', { count: n }),
  };
}

/** Up to three overlapping faces and "+N" (design faces()). */
export function Faces({ people, size = 33 }: { people: Who[]; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {people.slice(0, 3).map((p, i) => (
        <View key={p.key} style={{ marginLeft: i ? size * -0.3 : 0 }}>
          <PersonAvatar person={p} size={size} ring={colors.paper} />
        </View>
      ))}
      {people.length > 3 ? (
        <View
          style={{
            width: size,
            height: size,
            marginLeft: size * -0.3,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: colors.paper,
            backgroundColor: colors.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <AppText variant="label" style={{ fontSize: size * 0.34, lineHeight: size * 0.5 }}>
            +{people.length - 3}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

/** The faces and their number, opening the contributors (design .sfRoster). */
export function Roster({ people, onPress }: { people: Who[]; onPress: () => void }) {
  const { colors } = useTheme();
  const text = useSharedText();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginTop: 12,
        paddingVertical: 12,
        paddingHorizontal: 15,
        borderRadius: 21,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
        boxShadow: '0 0 0 1px #183c350b',
        ...sink(pressed),
      })}
    >
      <Faces people={people} />
      <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 14 }}>
        {text.contributors(people.length)}
      </AppText>
      <Icon name="next" color={colors.muted} size={17} />
    </Pressable>
  );
}

/** One person of a shared fund in a box (design .pRow): a figure on the right, or a chevron. */
export function WhoRow({
  who,
  sub,
  value,
  under,
  chosen,
  first,
  disabled,
  onPress,
}: {
  who: Pick<Who, 'name' | 'image' | 'avatar'>;
  sub: string;
  value?: string;
  /** Under the value. */
  under?: string;
  chosen?: boolean;
  first?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
        minHeight: 71,
        paddingVertical: 11,
        opacity: disabled ? 0.5 : 1,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <PersonAvatar person={who} size={42} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
          {who.name}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
          {sub}
        </AppText>
      </View>
      {value ? (
        <View style={{ alignItems: 'flex-end' }}>
          <AppText variant="bodyStrong" style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}>
            {value}
          </AppText>
          <AppText variant="small" tone="ink" style={{ fontSize: 12, marginTop: 2 }}>
            {under}
          </AppText>
        </View>
      ) : (
        <Icon
          name={chosen ? 'check' : 'next'}
          color={chosen ? colors.credit : colors.muted}
          size={17}
        />
      )}
    </Pressable>
  );
}

/** Name, words and target on the green card (design info() .acctHero.ready). */
export function TargetHero({
  fund,
  sub,
  goal,
}: {
  fund: Parameters<typeof FundDisc>[0]['fund'] & { name: string };
  sub: string;
  goal: string | null;
}) {
  const { t } = useI18n();
  return (
    <AccountHero mark={<FundDisc fund={fund} size={60} />} title={fund.name} subtitle={sub}>
      <HeroFigure label={t(goal ? 'shared.target' : 'shared.noTargetSet')} value={goal ?? ''} />
    </AccountHero>
  );
}

/** What the fund allows, as two tiles, and the account that receives its money (design .sfRules). */
export function Rules({
  refunds,
  withdrawals,
  account,
}: {
  refunds: boolean;
  withdrawals: boolean;
  account?: Pick<Account, 'name' | 'type' | 'icon' | 'color'> | null;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const card = {
    backgroundColor: colors.paper,
    boxShadow: '0 0 0 1px #183c350b',
    flexDirection: 'row',
    alignItems: 'center',
  } as const;
  const rule = (icon: IconName, tint: Tint, label: string, on: boolean) => (
    <View
      accessible
      style={{
        ...card,
        flex: 1,
        gap: 10,
        paddingVertical: 13,
        paddingHorizontal: 12,
        borderRadius: 20,
      }}
    >
      <Token icon={icon} tint={on ? tint : 'stone'} size={38} iconSize={19} round />
      <View style={{ flex: 1 }}>
        <AppText
          variant="bodyStrong"
          tone={on ? 'ink' : 'muted'}
          numberOfLines={1}
          style={{ fontSize: 14 }}
        >
          {label}
        </AppText>
        <AppText variant="label" tone={on ? 'credit' : 'muted'} style={{ fontSize: 13 }}>
          {t(on ? 'shared.allowed' : 'shared.off')}
        </AppText>
      </View>
    </View>
  );
  return (
    <>
      <SectionLine title={t('shared.rulesTitle')} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {rule('refund', 'lilac', t('shared.refundsRule'), refunds)}
        {rule('outgoing', 'gold', t('shared.withdrawalsRule'), withdrawals)}
      </View>
      {account ? (
        <View
          style={{
            ...card,
            gap: 13,
            minHeight: 72,
            marginTop: 10,
            paddingHorizontal: 15,
            borderRadius: 22,
          }}
        >
          <AccountStamp account={account} size={44} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
              {account.name}
            </AppText>
            <AppText variant="small" style={{ fontSize: 12.5, marginTop: 2 }}>
              {t('shared.receivesDefault')}
            </AppText>
          </View>
        </View>
      ) : null}
    </>
  );
}

/** Target progress (design progress()): nothing without a target, when hidden or when closed. */
export function SharedProgress({
  fund,
  currency,
  hidden,
  detail,
  light,
}: {
  fund: SharedFund;
  currency: string;
  hidden: boolean;
  detail?: boolean;
  light?: boolean;
}) {
  const { t, lang } = useI18n();
  const goal = goalOf(fund);
  if (!goal || hidden || isClosed(fund)) return null;
  const raised = raisedOf(fund);
  const pct = goalPercent(raised, goal);
  const text = {
    fontSize: 11.5,
    fontWeight: '600' as const,
    ...(light ? { color: onCard.soft } : {}),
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
          {pct === 100
            ? t('shared.reached')
            : t('shared.percentOf', { pct, amount: formatMoney(goal, currency, lang) })}
        </AppText>
      </View>
      {detail ? (
        <AppText variant="small" style={{ ...text, marginTop: 7 }}>
          {t('shared.raised', { amount: formatMoney(raised, currency, lang) })}
        </AppText>
      ) : null}
    </View>
  );
}

/** One shared fund in a list, as a ticket with its first faces (design cards()). */
export function SharedCard({
  fund,
  currency,
  hidden,
  onPress,
}: {
  fund: SharedFund;
  currency: string;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const text = useSharedText();
  const members = membersOf(fund);
  const { icon, tint } = lookOf(markOf(fund));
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
      badge={<Faces people={members} size={25} />}
      sub={[isClosed(fund) ? t('shared.closed') : null, text.contributors(members.length)]
        .filter(Boolean)
        .join(' · ')}
      amount={formatMoney(fund.currentBalance, currency, lang, { hidden })}
      currency={currency}
      onPress={onPress}
    >
      <SharedProgress fund={fund} currency={currency} hidden={hidden} />
    </Ticket>
  );
}

/** Contributions, withdrawals and refunds on one thread, or by day with their labels (design entries()). */
export function SharedEntries({
  entries,
  days,
  hidden,
  onPress,
}: {
  entries: SharedEntry[];
  days?: boolean;
  hidden: boolean;
  onPress: (e: SharedEntry) => void;
}) {
  const { t } = useI18n();
  if (!entries.length)
    return (
      <EmptyState
        art="lens"
        title={t('shared.noEntriesFound')}
        text={t('shared.noEntriesFoundText')}
      />
    );
  // The entry lists draw transactions; a shared entry has the same fields under other names.
  const items = entries.map((e) => ({ ...e, date: e.createdAt })) as unknown as Transaction[];
  const entryOf = (tx: Transaction) => tx as unknown as SharedEntry;
  const look: EntryLook = (tx) => {
    const e = entryOf(tx);
    const who = whoOf(e);
    const out = e.type === 'withdrawal';
    return {
      ...KIND_LOOK[e.type],
      sign: e.type === 'contribution' ? 1 : -1,
      title: e.purpose || (out || !who ? t(`shared.names.${e.type}`) : who.name),
      via: out && who ? t('shared.toName', { name: who.name }) : t(`shared.names.${e.type}`),
      ...(!out && who ? { mark: <PersonAvatar person={who} size={40} /> } : {}),
    };
  };
  const common = { items, hidden, look, onPress: (tx: Transaction) => onPress(entryOf(tx)) };
  return days ? (
    <TransactionDays {...common} more={false} trail />
  ) : (
    <TransactionThread {...common} />
  );
}

/** Receipt of an entry being reviewed, just recorded or opened from history (design receipt()). */
export function SharedReceipt({
  kind,
  fund,
  amount,
  currency,
  who,
  handoff,
  purpose,
  accountName,
  date,
  labels,
  note,
  mode,
  children,
}: {
  kind: EntryKind;
  fund: Pick<SharedFund, 'name' | 'icon' | 'color'>;
  amount: number;
  currency: string;
  who?: Pick<Who, 'name' | 'image' | 'avatar'> | null;
  handoff?: boolean;
  purpose?: string | null;
  accountName?: string;
  date: string;
  labels: Labels;
  note?: string | null;
  mode: 'review' | 'done' | 'details';
  /** More lines at the end (still refundable, balance after). */
  children?: ReactNode;
}) {
  const { t, lang } = useI18n();
  const done = mode === 'done';
  const incoming = kind === 'contribution';
  const whoLabel = incoming
    ? t('shared.contributor')
    : kind === 'withdrawal'
      ? t(handoff ? 'shared.beneficiary' : 'shared.givenTo')
      : t(mode === 'review' ? 'shared.refundTo' : 'shared.refundedTo');
  const lines: ComponentProps<typeof Line>[] = [
    ...(done ? [{ label: t('shared.sharedFund'), value: fund.name }] : []),
    ...(who
      ? [{ label: whoLabel, value: who.name, mark: <PersonAvatar person={who} size={30} /> }]
      : []),
    ...(purpose ? [{ label: t('shared.purpose'), value: purpose }] : []),
    ...(accountName
      ? [
          {
            label: t(incoming ? 'shared.receivingAccount' : 'shared.sourceAccount'),
            value: accountName,
          },
        ]
      : []),
    { label: t('accounts.date'), value: formatDate(date, lang, 'medium') },
  ];
  return (
    <>
      <Receipt
        {...KIND_LOOK[kind]}
        art={done ? <FundScene fund={markOf(fund)} glyph={incoming ? 'in' : 'out'} /> : undefined}
        title={done ? t(`shared.done.${kind}`) : fund.name}
        amount={formatMoney(amount, currency, lang)}
      />
      <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
        {lines.map((l, i) => (
          <Line key={l.label} first={!i} {...l} />
        ))}
        <LabelLines value={labels} />
        {note ? <Line label={t('accounts.note')} value={note} /> : null}
        {children}
      </Panel>
    </>
  );
}
