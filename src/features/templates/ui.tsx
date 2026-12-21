import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api, type Fund, type Person, type Tag, type Template } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ChoiceField,
  Notice,
  PickerSheet,
  PickRow,
  SelectField,
  sink,
} from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { AccountStamp, TicketShell } from '@/features/accounts/ui';
import { CollectionPicker, CollectionThumb } from '@/features/collections/ui';
import { freeIn, useFunds } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import { FlowBadge, Panel, Token } from '@/features/home/ui';
import { colorOf, iconOf, markColors } from '@/features/labels';
import { DateRow, DetailInput, DetailRow, LabelFields, LabelLines } from '@/features/labels/fields';
import type { CategoryRef } from '@/features/labels/pickers';
import { LabelMark, Mark, Segment, Trail, useMarkColors } from '@/features/labels/ui';
import { usePeople } from '@/features/people';
import { AmountCard, Line, PersonAvatar, PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { AccountHero, HeroFigure } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';
import {
  amountOf,
  type Draft,
  entryOf,
  isIncoming,
  namedTags,
  POLICIES,
  type Shares,
} from './index';

type Kinded = { kind: Template['type']; received: boolean; category?: CategoryRef | null };
export const kinded = (t: Template): Kinded => ({
  kind: t.type,
  received: t.received,
  category: t.category,
});

/** "Expense", "Gift sent", "Gift received", … */
export function useKindLabel() {
  const { t } = useI18n();
  return (d: Kinded) =>
    d.kind === 'gift'
      ? t(d.received ? 'templates.giftReceived' : 'templates.giftSent')
      : t(`templates.kinds.${d.kind}`);
}

const KIND_ICON = {
  expense: 'outgoing',
  income: 'incoming',
  gift: 'gift',
  transfer: 'swap',
} as const;

/** The category's colour, or green for money in and purple for the rest (design tone). */
export const toneOf = (d: Kinded) =>
  d.category ? colorOf(d.category) : isIncoming(d) ? '#197654' : '#7354a3';

/** The category's mark, or the kind's (design tp mark). */
export function TemplateMark({ d, size = 42 }: { d: Kinded; size?: number }) {
  if (d.category) return <LabelMark item={d.category} size={size} iconSize={size * 0.46} />;
  return <Mark icon={KIND_ICON[d.kind]} color={toneOf(d)} size={size} iconSize={size * 0.46} />;
}

export function useMoney() {
  const { lang } = useI18n();
  const { profile } = useActiveProfile();
  return (v: number, hidden = false) => formatMoney(v, profile?.currency ?? '', lang, { hidden });
}

export function useAmountText() {
  const { t } = useI18n();
  const money = useMoney();
  return (tpl: Template, hidden = false) =>
    tpl.amount && Number(tpl.amount) ? money(Number(tpl.amount), hidden) : t('templates.variable');
}

/** "Expense · Personal card" (design description). */
export function useDescription() {
  const { t } = useI18n();
  const kind = useKindLabel();
  return (tpl: Template) =>
    `${kind(kinded(tpl))} · ${tpl.account?.name ?? t('templates.anyAccount')}`;
}

/** Templates in one box, to use one (design .tpItem). */
export function TemplateRows({
  items,
  hidden,
  onPress,
}: {
  items: Template[];
  hidden: boolean;
  onPress: (tpl: Template) => void;
}) {
  const amount = useAmountText();
  const describe = useDescription();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((x, i) => (
        <PickRow
          key={x.id}
          first={!i}
          stays
          leading={<TemplateMark d={kinded(x)} size={41} />}
          title={x.name}
          sub={describe(x)}
          value={amount(x, hidden)}
          onPress={() => onPress(x)}
        />
      ))}
    </Panel>
  );
}

/** A template as a pre-filled ticket (design .tpSlip): its mark on a stub, then what it fills in. */
export function TemplateSlip({
  tpl,
  tags,
  hidden,
  onPress,
  onMenu,
}: {
  tpl: Template;
  tags?: Tag[];
  hidden: boolean;
  onPress: () => void;
  onMenu: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const money = useMoney();
  const describe = useDescription();
  const d = kinded(tpl);
  const tone = useMarkColors(toneOf(d));
  const amount = Number(tpl.amount ?? 0);
  const uses = tpl.useCount ?? 0;
  return (
    <View>
      <TicketShell
        color={tone.bg}
        onPress={onPress}
        stub={
          <View style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}>
            <Icon
              name={d.category ? iconOf(d.category) : KIND_ICON[d.kind]}
              color={tone.fg}
              size={24}
            />
            <View style={{ position: 'absolute', left: 6, top: 6 }}>
              <FlowBadge flow={d.kind === 'transfer' ? 'both' : isIncoming(d) ? 'in' : 'out'} />
            </View>
          </View>
        }
      >
        <View
          style={{
            flex: 1,
            minWidth: 0,
            paddingTop: 12,
            paddingBottom: 11,
            paddingLeft: 16,
            paddingRight: 44,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <AppText
              variant="bodyStrong"
              numberOfLines={1}
              style={{ fontSize: 15.5, flexShrink: 1 }}
            >
              {tpl.name}
            </AppText>
            {tpl.favorite ? <Star size={13} /> : null}
          </View>
          <AppText variant="small" numberOfLines={1} style={{ fontSize: 12, marginTop: 1 }}>
            {describe(tpl)}
          </AppText>
          <Trail tags={namedTags(tpl.tagSlugs, tags)} />
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              columnGap: 8,
              marginTop: 8,
            }}
          >
            {amount ? (
              <AppText
                variant="bodyStrong"
                style={{ fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }}
              >
                {money(amount, hidden)}
              </AppText>
            ) : (
              <View
                style={{
                  paddingVertical: 2,
                  paddingHorizontal: 9,
                  borderRadius: 11,
                  borderWidth: 1.4,
                  borderStyle: 'dashed',
                  borderColor: colors.hero.stitch,
                }}
              >
                <AppText variant="label" tone="muted" style={{ fontSize: 12 }}>
                  {t('templates.askShort')}
                </AppText>
              </View>
            )}
            <AppText variant="small" style={{ fontSize: 11.5 }}>
              {uses ? t('templates.usedN', { n: uses }) : t('templates.notUsed')}
            </AppText>
          </View>
        </View>
      </TicketShell>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('templates.optionsFor', { name: tpl.name })}
        hitSlop={6}
        onPress={onMenu}
        style={({ pressed }) => ({
          position: 'absolute',
          right: 7,
          top: 7,
          width: 34,
          height: 34,
          borderRadius: 17,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? colors.pressedBg : 'transparent',
        })}
      >
        <Icon name="more" color={colors.ink} size={19} />
      </Pressable>
    </View>
  );
}

const Star = ({ size }: { size: number }) => (
  <View>
    <Icon name="star" color="#edaa37" size={size} fill />
    <View style={{ position: 'absolute' }}>
      <Icon name="star" color="#a86613" size={size} />
    </View>
  </View>
);

/** Background and ink of the favourite cards, in turn (design .tpCard). */
const CARD_LOOK = {
  light: [
    ['#fbe7c6', '#5d3919'],
    ['#e1eee2', '#204b39'],
    ['#e5e4f7', '#3f3667'],
  ],
  dark: [
    ['#483729', '#ffdfba'],
    ['#284c3b', '#d4f8dc'],
    ['#363554', '#eeeafa'],
  ],
} as const;

/** A starred template on the favorites rail (design .tpCard). */
export function FavoriteCard({
  tpl,
  n,
  hidden,
  onPress,
}: {
  tpl: Template;
  /** Its place on the rail, which gives its colours. */
  n: number;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { scheme } = useTheme();
  const amount = useAmountText();
  const [bg, ink] = CARD_LOOK[scheme === 'dark' ? 'dark' : 'light'][n % 3];
  const tone = useMarkColors(toneOf(kinded(tpl)));
  const icon = tpl.category ? iconOf(tpl.category) : KIND_ICON[tpl.type];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: 169,
        paddingTop: 13,
        paddingHorizontal: 15,
        paddingBottom: 15,
        borderRadius: 21,
        backgroundColor: bg,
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
          borderRadius: 16,
          borderWidth: 1.4,
          borderStyle: 'dashed',
          borderColor: `${ink}38`,
        }}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <View
          style={{
            width: 41,
            height: 41,
            borderRadius: 21,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: scheme === 'dark' ? tone.bg : '#fffcf2c9',
          }}
        >
          <Icon name={icon} color={tone.fg} size={21} />
        </View>
        <Star size={17} />
      </View>
      <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14, color: ink }}>
        {tpl.name}
      </AppText>
      <AppText
        variant="bodyStrong"
        numberOfLines={1}
        style={{ marginTop: 2, fontSize: 17, color: ink, fontVariant: ['tabular-nums'] }}
      >
        {amount(tpl, hidden)}
      </AppText>
      <AppText variant="small" numberOfLines={1} style={{ marginTop: 1, fontSize: 12, color: ink }}>
        {tpl.account?.name ?? t('templates.anyAccount')}
      </AppText>
    </Pressable>
  );
}

/** Mark, name and kind above a template's options and questions (design .tpTitle). */
export function TemplateTitle({ d, name, sub }: { d: Kinded; name: string; sub: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 13,
        marginTop: 8,
        marginBottom: 15,
      }}
    >
      <TemplateMark d={d} size={52} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 16 }}>
          {name}
        </AppText>
        <AppText variant="small" style={{ marginTop: 2 }}>
          {sub}
        </AppText>
      </View>
    </View>
  );
}

/** The green card that heads a template's own screens (design .tpHero). */
export function TemplateHero({
  d,
  name,
  sub,
  hidden,
}: {
  d: Draft;
  name: string;
  sub: string;
  hidden?: boolean;
}) {
  const { t } = useI18n();
  const money = useMoney();
  const look = { ...d, category: d.labels.category };
  const value = amountOf(d);
  const icon = look.category ? iconOf(look.category) : KIND_ICON[d.kind];
  return (
    <View style={{ marginTop: 8 }}>
      <AccountHero
        mark={
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#fff7dc',
            }}
          >
            <Icon name={icon} color={markColors(toneOf(look), false, '#ffffff').fg} size={26} />
          </View>
        }
        title={name.trim() || t('templates.untitled')}
        subtitle={sub}
      >
        <HeroFigure
          label={t('templates.amount')}
          value={value ? money(value, hidden) : t('templates.askShort')}
          chip={!value}
        />
      </AccountHero>
    </View>
  );
}

/** The details of a draft (design lines): accounts, person, fund, labels, collection, note. */
export function DraftLines({
  d,
  setup,
  date,
  extra,
}: {
  d: Draft;
  setup?: boolean;
  date?: string;
  extra?: ReactNode;
}) {
  const { t } = useI18n();
  const ask = t('templates.askEachTime');
  const transfer = d.kind === 'transfer';
  return (
    <>
      <Line
        first
        label={t(
          isIncoming(d) ? 'tx.receiveIn' : transfer ? 'templates.fromAccount' : 'tx.payFrom',
        )}
        value={d.account?.name ?? ask}
      />
      {transfer ? <Line label={t('templates.toAccount')} value={d.to?.name ?? ask} /> : null}
      {d.kind === 'gift' ? (
        <Line
          label={t(d.received ? 'templates.from' : 'templates.to')}
          value={d.person?.name ?? ask}
        />
      ) : null}
      {d.fund ? <Line label={t('templates.fund')} value={d.fund.name} /> : null}
      <LabelLines value={d.labels} />
      {setup && !d.labels.collection ? (
        <Line label={t('collections.one')} value={t(`templates.policies.${d.policy}`)} />
      ) : null}
      {d.note.trim() ? <Line label={t('accounts.note')} value={d.note.trim()} /> : null}
      {date ? <Line label={t('accounts.date')} value={date} /> : null}
      {extra}
    </>
  );
}

export type Pick = 'account' | 'to' | 'person' | 'fund' | 'amount' | 'policy' | 'collection' | null;

/**
 * The fields of a template (setup: defaults, "Ask me each time" allowed) or of one use of it
 * (design fields): gift direction, amount, person, accounts, fund, labels, date, note.
 */
export function TemplateFields({
  d,
  set,
  setup,
  focus,
  shares,
  day,
  onDay,
  open = null,
  error,
}: {
  d: Draft;
  set: (d: Draft) => void;
  setup?: boolean;
  focus?: Parameters<typeof LabelFields>[0]['focus'];
  /** What the funds hold, to say what a use can take from each. */
  shares?: Shares;
  day?: string;
  onDay?: (day: string) => void;
  /** The choice already open when the fields appear. */
  open?: Pick;
  error?: string;
}) {
  const { t, lang } = useI18n();
  const { accounts } = useAccounts();
  const { people } = usePeople();
  const { funds } = useFunds();
  const { profile } = useActiveProfile();
  const [pick, setPick] = useState<Pick>(open);
  const [pending, setPending] = useState('');
  const [amountError, setAmountError] = useState(false);
  const currency = d.account?.currency ?? profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const transfer = d.kind === 'transfer';
  const gift = d.kind === 'gift';
  // Only when recording: money can leave nothing but what holds some.
  const spending = !setup && !isIncoming(d);
  const ask = t('templates.askEachTime');
  const optional = (label: string) => (setup ? t('accounts.optional', { label }) : label);
  const balance = (a: Account) =>
    t('templates.balance', { amount: money(Number(a.currentBalance ?? 0)) });
  const inFund = (f: Fund) => (d.account ? (shares?.[f.id]?.[d.account.id] ?? 0) : 0);
  const accountField = (key: 'account' | 'to', label: string) => {
    const a = d[key];
    return (
      <ChoiceField
        label={optional(label)}
        name={a?.name ?? (setup ? ask : t('accounts.choose'))}
        sub={a && !setup ? balance(a) : undefined}
        leading={
          a ? (
            <AccountStamp account={a} size={39} />
          ) : (
            <Token icon="wallet" tint="sky" size={39} iconSize={20} />
          )
        }
        onPress={() => setPick(key)}
      />
    );
  };
  const free = !d.account || isIncoming(d) ? null : d.fund ? inFund(d.fund) : freeIn(d.account);

  return (
    <View>
      {gift ? (
        <View style={{ marginTop: 18 }}>
          <Segment
            items={['gave', 'received'] as const}
            value={d.received ? 'received' : 'gave'}
            label={(k) => t(k === 'gave' ? 'templates.iGave' : 'templates.iReceived')}
            onChange={(k) =>
              set({
                ...d,
                received: k === 'received',
                labels: { ...d.labels, category: null },
              })
            }
          />
        </View>
      ) : null}
      {setup ? (
        <ChoiceField
          label={optional(t('templates.amount'))}
          name={d.amount ? money(Number(d.amount)) : t('templates.enterEachTime')}
          leading={<Token icon="coin" tint="gold" size={39} iconSize={20} />}
          onPress={() => {
            setPending(d.amount);
            setAmountError(false);
            setPick('amount');
          }}
        />
      ) : (
        <AmountCard
          label={t('people.amountIn', { currency })}
          value={d.amount}
          onChange={(v) => set({ ...d, amount: sanitizeAmount(v, 3) })}
        />
      )}
      {gift ? (
        <ChoiceField
          label={optional(t(d.received ? 'templates.from' : 'templates.to'))}
          name={d.person?.name ?? (setup ? ask : t('templates.choosePerson'))}
          leading={
            d.person ? (
              <PersonAvatar person={d.person} size={39} />
            ) : (
              <Token icon="user" tint="mint" size={39} iconSize={20} />
            )
          }
          onPress={() => setPick('person')}
        />
      ) : null}
      {accountField(
        'account',
        t(isIncoming(d) ? 'tx.receiveIn' : transfer ? 'templates.fromAccount' : 'tx.payFrom'),
      )}
      {transfer ? (
        accountField('to', t('templates.toAccount'))
      ) : funds && !funds.length && !d.fund ? (
        <SelectField
          locked
          label={t('accounts.optional', { label: t('templates.fund') })}
          value={t('templates.unallocated')}
          leading={<Token icon="coin" tint="mint" size={34} iconSize={19} />}
          suffix={t('people.noFund')}
        />
      ) : (
        <ChoiceField
          label={t('accounts.optional', { label: t('templates.fund') })}
          name={d.fund?.name ?? t('templates.unallocated')}
          sub={
            free === null || (d.fund && !shares)
              ? undefined
              : t('templates.free', { amount: money(free) })
          }
          leading={
            d.fund ? (
              <FundMark fund={d.fund} size={39} square />
            ) : (
              <Token icon="coin" tint="mint" size={39} iconSize={20} />
            )
          }
          onPress={() => setPick('fund')}
        />
      )}
      <LabelFields
        entry={entryOf(d)}
        uncategorized={transfer}
        value={d.labels}
        onChange={(labels) =>
          set({ ...d, labels, ...(setup && labels.collection ? { policy: 'specific' } : {}) })
        }
        focus={setup ? undefined : focus}
        collectionSlot={
          setup ? (
            <DetailRow
              first
              icon={d.policy === 'focus' ? 'focus' : 'folder'}
              mark={
                d.labels.collection ? (
                  <CollectionThumb c={d.labels.collection} size={45} square />
                ) : null
              }
              label={d.labels.collection?.name ?? t(`templates.policies.${d.policy}`)}
              caption={t('collections.one')}
              onPress={() => setPick('policy')}
            />
          ) : undefined
        }
      >
        {day && onDay ? <DateRow value={day} onChange={onDay} /> : null}
        <DetailInput
          icon="edit"
          label={t('accounts.note')}
          value={d.note}
          onChangeText={(note) => set({ ...d, note })}
          placeholder={t('tx.notePlaceholder')}
          maxLength={100}
        />
      </LabelFields>
      {error ? (
        <View style={{ marginTop: 12 }}>
          <Notice kind="error" icon="warn" text={error} />
        </View>
      ) : null}

      <PickerSheet<Account>
        visible={pick === 'account' || pick === 'to'}
        onClose={() => setPick(null)}
        title={t(pick === 'to' ? 'templates.destination' : 'tx.chooseAccount')}
        items={(accounts ?? []).filter((a) => pick !== 'to' || a.id !== d.account?.id)}
        keyOf={(a) => a.id}
        labelOf={(a) => a.name}
        subtitleOf={balance}
        leadingOf={(a) => <AccountStamp account={a} size={42} />}
        lockedOf={(a) =>
          spending && pick === 'account' && Number(a.currentBalance ?? 0) <= 0
            ? t('people.noMoneyIn')
            : null
        }
        selected={(pick === 'to' ? d.to : d.account)?.id}
        none={
          setup ? { label: ask, onPick: () => set({ ...d, [pick ?? 'account']: null }) } : undefined
        }
        onPick={(a) =>
          pick === 'to'
            ? set({ ...d, to: a })
            : set({ ...d, account: a, to: d.to?.id === a.id ? null : d.to })
        }
      />
      <PickerSheet<Person>
        visible={pick === 'person'}
        onClose={() => setPick(null)}
        title={t('templates.choosePerson')}
        items={people ?? []}
        keyOf={(p) => p.id}
        labelOf={(p) => p.name}
        subtitleOf={(p) => p.relationship ?? ''}
        leadingOf={(p) => <PersonAvatar person={p} size={42} />}
        selected={d.person?.id}
        none={setup ? { label: ask, onPick: () => set({ ...d, person: null }) } : undefined}
        onPick={(person) => set({ ...d, person })}
      />
      <PickerSheet<Fund>
        visible={pick === 'fund'}
        onClose={() => setPick(null)}
        title={t('templates.chooseFund')}
        items={funds ?? []}
        keyOf={(f) => f.id}
        labelOf={(f) => f.name}
        subtitleOf={(f) =>
          d.account && shares
            ? t('templates.inAccount', { amount: money(inFund(f)), account: d.account.name })
            : undefined
        }
        leadingOf={(f) => <FundMark fund={f} size={42} />}
        lockedOf={(f) =>
          spending && d.account && shares && inFund(f) <= 0
            ? t('people.noMoneyInNamed', { name: d.account.name })
            : null
        }
        selected={d.fund?.id}
        none={{ label: t('templates.unallocated'), onPick: () => set({ ...d, fund: null }) }}
        onPick={(fund) => set({ ...d, fund })}
      />

      <BottomSheet
        visible={pick === 'amount'}
        onClose={() => setPick(null)}
        title={t('templates.defaultAmount')}
      >
        <AppText center>{t('templates.defaultAmountLead')}</AppText>
        <AmountCard
          label={t('people.amountIn', { currency })}
          value={pending}
          onChange={(v) => {
            setPending(sanitizeAmount(v, 3));
            setAmountError(false);
          }}
        />
        {amountError ? (
          <View style={{ marginTop: 10 }}>
            <Notice kind="error" icon="warn" text={t('templates.errors.amount')} />
          </View>
        ) : null}
        <View style={{ marginTop: 16, gap: 4 }}>
          <Button
            label={t('templates.useAmount')}
            onPress={() => {
              if (!Number(pending)) return setAmountError(true);
              set({ ...d, amount: pending });
              setPick(null);
            }}
          />
          <Button
            kind="link"
            label={t('templates.enterEachTime')}
            onPress={() => {
              set({ ...d, amount: '' });
              setPick(null);
            }}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={pick === 'policy'}
        onClose={() => setPick(null)}
        title={t('templates.collectionBehavior')}
      >
        {POLICIES.map((p, i) => (
          <PickRow
            key={p}
            first={!i}
            leading={
              <Token
                icon={p === 'focus' ? 'focus' : p === 'specific' ? 'folder' : 'close'}
                tint={p === 'focus' ? 'mint' : p === 'specific' ? 'lilac' : 'stone'}
                size={45}
                iconSize={22}
                round
              />
            }
            title={t(`templates.policies.${p}`)}
            sub={t(`templates.policyHints.${p}`)}
            on={d.policy === p}
            onPress={() => {
              if (p === 'specific') return setPick('collection');
              set({ ...d, policy: p, labels: { ...d.labels, collection: null } });
              setPick(null);
            }}
          />
        ))}
        <View style={{ marginTop: 10 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setPick(null)} />
        </View>
      </BottomSheet>
      <CollectionPicker
        visible={pick === 'collection'}
        onClose={() => setPick(null)}
        selected={d.labels.collection}
        onPick={(collection) =>
          set({
            ...d,
            policy: collection ? 'specific' : 'none',
            labels: { ...d.labels, collection },
          })
        }
      />
    </View>
  );
}

/**
 * A template's options (design tpMenu) and the archive / restore confirmation. `ask` opens the
 * confirmation straight away (the detail's Restore button).
 */
export function TemplateMenu({
  tpl,
  visible,
  onClose,
  onUse,
  onChanged,
  ask: asked,
}: {
  tpl: Template;
  visible: boolean;
  onClose: () => void;
  onUse: () => void;
  onChanged: (archived?: boolean) => void;
  ask?: 'archive' | 'restore';
}) {
  const { t } = useI18n();
  const describe = useDescription();
  const { submit, busy } = useSubmit();
  const [confirm, setConfirm] = useState<'archive' | 'restore' | null>(null);
  const ask = asked ?? confirm;
  const go = (fn: () => void) => {
    onClose();
    fn();
  };
  const open = (pathname: '/templates/[id]' | '/templates/history') =>
    go(() => router.push({ pathname, params: { id: tpl.id } }));
  return (
    <>
      <BottomSheet visible={visible && !ask} onClose={onClose}>
        <TemplateTitle d={kinded(tpl)} name={tpl.name} sub={describe(tpl)} />
        {tpl.archivedAt ? null : (
          <PersonOption
            first
            icon="play"
            tint="mint"
            label={t('templates.use')}
            onPress={() => go(onUse)}
          />
        )}
        <PersonOption
          first={!!tpl.archivedAt}
          icon="list"
          tint="sky"
          label={t('templates.details')}
          onPress={() => open('/templates/[id]')}
        />
        <PersonOption
          icon="edit"
          tint="mint"
          label={t('templates.edit')}
          onPress={() =>
            go(() => router.push({ pathname: '/templates/form', params: { id: tpl.id } }))
          }
        />
        <PersonOption
          icon="star"
          tint="gold"
          label={t(tpl.favorite ? 'templates.unfavorite' : 'templates.favorite')}
          onPress={async () => {
            const r = await submit(
              () =>
                api.patch('/templates/{id}', {
                  params: { id: tpl.id },
                  body: { favorite: !tpl.favorite } as never,
                }),
              { quiet: true },
            );
            onClose();
            if (r.ok) onChanged();
          }}
        />
        <PersonOption
          icon="repeatCopy"
          tint="lilac"
          label={t('templates.duplicate')}
          onPress={() =>
            go(() => router.push({ pathname: '/templates/form', params: { copy: tpl.id } }))
          }
        />
        <PersonOption
          icon="clock"
          tint="sky"
          label={t('templates.history')}
          onPress={() => open('/templates/history')}
        />
        {tpl.archivedAt ? (
          <PersonOption
            icon="archive"
            tint="mint"
            label={t('templates.restore')}
            onPress={() => setConfirm('restore')}
          />
        ) : (
          <PersonOption
            icon="archive"
            tint="rose"
            danger
            label={t('templates.archive')}
            onPress={() => setConfirm('archive')}
          />
        )}
        <View style={{ marginTop: 10 }}>
          <Button kind="link" label={t('common.cancel')} onPress={onClose} />
        </View>
      </BottomSheet>
      {ask ? (
        <PersonConfirm
          visible={visible}
          onClose={() => {
            setConfirm(null);
            onClose();
          }}
          busy={busy}
          icon="archive"
          tint={ask === 'archive' ? 'gold' : 'mint'}
          title={t(ask === 'archive' ? 'templates.archiveTitle' : 'templates.restoreTitle', {
            name: tpl.name,
          })}
          text={t(ask === 'archive' ? 'templates.archiveText' : 'templates.restoreText')}
          action={t(ask === 'archive' ? 'templates.archive' : 'templates.restore')}
          onConfirm={async () => {
            const r = await submit(() =>
              ask === 'archive'
                ? api.delete('/templates/{id}', { params: { id: tpl.id } })
                : api.post('/templates/{id}/unarchive', { params: { id: tpl.id } }),
            );
            setConfirm(null);
            onClose();
            if (r.ok) onChanged(ask === 'archive');
          }}
        />
      ) : null}
    </>
  );
}
