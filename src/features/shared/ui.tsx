import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { SharedEntry, SharedFund } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, EmptyState } from '@/components/ui';
import { onCard } from '@/features/accounts/hero';
import { goalPercent } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import type { Tint } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { Line, PersonAvatar } from '@/features/people/ui';
import { EntryRow } from '@/features/transactions/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import {
  amountOf,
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

export function WhoAvatar({ who, size = 42 }: { who: Pick<Who, 'name' | 'image'>; size?: number }) {
  return <PersonAvatar person={who} size={size} />;
}

/** Up to three overlapping faces and "+N" (design faces()). */
export function Faces({ people }: { people: Who[] }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {people.slice(0, 3).map((p, i) => (
        <View key={p.key} style={{ marginLeft: i ? -10 : 0 }}>
          <PersonAvatar person={p} size={32} ring={colors.paper} />
        </View>
      ))}
      {people.length > 3 ? (
        <AppText variant="label" style={{ marginLeft: 6, fontSize: 12 }}>
          +{people.length - 3}
        </AppText>
      ) : null}
    </View>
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

/** One shared fund in a list (design cards()). */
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
        <FundMark fund={markOf(fund)} />
        <View style={{ flex: 1 }}>
          <AppText
            tone="ink"
            numberOfLines={1}
            style={{ fontSize: 14, fontWeight: '700', letterSpacing: -0.3 }}
          >
            {fund.name}
          </AppText>
          <AppText variant="small" style={{ fontSize: 12, marginTop: 3 }}>
            {[isClosed(fund) ? t('shared.closed') : null, text.contributors(membersOf(fund).length)]
              .filter(Boolean)
              .join(' · ')}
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
          {formatMoney(fund.currentBalance, currency, lang, { hidden })}
        </AppText>
        <Icon name="next" color={colors.muted} size={15} />
      </View>
      <SharedProgress fund={fund} currency={currency} hidden={hidden} />
    </Pressable>
  );
}

/** Contributions, withdrawals and refunds, newest first (design entries()). */
export function SharedEntries({
  entries,
  currency,
  hidden,
  onPress,
}: {
  entries: SharedEntry[];
  currency: string;
  hidden: boolean;
  onPress: (e: SharedEntry) => void;
}) {
  const { t, lang } = useI18n();
  if (!entries.length)
    return (
      <EmptyState
        icon="ledger"
        title={t('shared.noEntriesFound')}
        text={t('shared.noEntriesFoundText')}
      />
    );
  return (
    <Panel style={{ paddingHorizontal: 15 }}>
      {entries.map((e, i) => {
        const who = whoOf(e);
        const out = e.type === 'withdrawal';
        const title = e.purpose || (out || !who ? t('shared.names.withdrawal') : who.name);
        const sub =
          out && who ? t('shared.toName', { name: who.name }) : t(`shared.names.${e.type}`);
        return (
          <EntryRow
            key={e.id}
            first={i === 0}
            {...KIND_LOOK[e.type]}
            tokenSize={42}
            mark={!out && who ? <WhoAvatar who={who} /> : undefined}
            title={title}
            sub={`${sub} · ${formatDate(e.createdAt, lang, 'short')}`}
            value={formatMoney(amountOf(e) * (e.type === 'contribution' ? 1 : -1), currency, lang, {
              hidden,
              signed: true,
            })}
            positive={e.type === 'contribution'}
            onPress={() => onPress(e)}
          />
        );
      })}
    </Panel>
  );
}

/** Receipt of an entry being reviewed, just recorded or opened from history (design receipt()). */
export function SharedReceipt({
  kind,
  fundName,
  amount,
  currency,
  who,
  handoff,
  purpose,
  accountName,
  date,
  note,
  mode,
  children,
}: {
  kind: EntryKind;
  fundName: string;
  amount: number;
  currency: string;
  who?: string;
  handoff?: boolean;
  purpose?: string | null;
  accountName?: string;
  date: string;
  note?: string | null;
  mode: 'review' | 'done' | 'details';
  /** More lines at the end (still refundable, balance after). */
  children?: ReactNode;
}) {
  const { t, lang } = useI18n();
  const done = mode === 'done';
  const whoLabel =
    kind === 'contribution'
      ? t('shared.contributor')
      : kind === 'withdrawal'
        ? t(handoff ? 'shared.beneficiary' : 'shared.givenTo')
        : t(mode === 'review' ? 'shared.refundTo' : 'shared.refundedTo');
  return (
    <>
      <View style={{ alignItems: 'center', paddingTop: done ? 40 : 18, paddingBottom: 18 }}>
        {done ? (
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
        ) : (
          <Token {...KIND_LOOK[kind]} size={56} iconSize={27} />
        )}
        <AppText variant="heading" center style={{ fontSize: 21, marginTop: 14 }}>
          {done ? t(`shared.done.${kind}`) : fundName}
        </AppText>
        <AppText
          variant="display"
          center
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 34, lineHeight: 44, marginTop: 12 }}
        >
          {formatMoney(amount, currency, lang)}
        </AppText>
      </View>
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        {done ? <Line first label={t('shared.sharedFund')} value={fundName} /> : null}
        {who ? <Line first={!done} label={whoLabel} value={who} /> : null}
        {purpose ? (
          <Line first={!done && !who} label={t('shared.purpose')} value={purpose} />
        ) : null}
        {accountName ? (
          <Line
            first={!done && !who && !purpose}
            label={t(kind === 'contribution' ? 'shared.receivingAccount' : 'shared.sourceAccount')}
            value={accountName}
          />
        ) : null}
        <Line
          first={!done && !who && !purpose && !accountName}
          label={t('accounts.date')}
          value={formatDate(date, lang, 'medium')}
        />
        {note ? <Line label={t('accounts.note')} value={note} /> : null}
        {children}
      </Panel>
    </>
  );
}
