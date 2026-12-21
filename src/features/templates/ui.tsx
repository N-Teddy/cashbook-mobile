import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import { type Account, api, type Fund, type Person, type Template } from '@/api';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ListRow,
  Notice,
  PickerSheet,
  rowTint,
  SelectField,
  TextField,
} from '@/components/ui';
import { lookOf, useAccounts } from '@/features/accounts';
import { Chips } from '@/features/accounts/ui';
import { CollectionPicker, CollectionThumb } from '@/features/collections/ui';
import { useFunds } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import { Token } from '@/features/home/ui';
import { LabelFields, LabelLines } from '@/features/labels/fields';
import type { CategoryRef } from '@/features/labels/pickers';
import { LabelMark } from '@/features/labels/ui';
import { usePeople } from '@/features/people';
import { AmountCard, Line, PersonAvatar, PersonConfirm, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { sanitizeAmount } from '@/lib/money';
import { useTheme } from '@/theme';
import { type Draft, entryOf, isIncoming, POLICIES } from './index';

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

/** The category's mark, or the kind's (design tp mark). */
export function TemplateMark({ d, size = 42 }: { d: Kinded; size?: number }) {
  if (d.category) return <LabelMark item={d.category} size={size} iconSize={size * 0.48} />;
  return (
    <Token
      icon={KIND_ICON[d.kind]}
      tint={isIncoming(d) ? 'mint' : d.kind === 'transfer' ? 'sky' : 'lilac'}
      size={size}
      iconSize={size * 0.48}
    />
  );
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
    `${kind(kinded(tpl))} · ${tpl.account?.name ?? t('templates.chooseAccount')}`;
}

/** One template in a list (design .tpItem): tap to use, … for its options. */
export function TemplateRow({
  tpl,
  hidden,
  first,
  onPress,
  onMenu,
}: {
  tpl: Template;
  hidden: boolean;
  first?: boolean;
  onPress: () => void;
  onMenu?: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const amount = useAmountText();
  const describe = useDescription();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 12,
          ...rowTint(pressed),
        })}
      >
        <TemplateMark d={kinded(tpl)} size={39} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 15 }}>
            {tpl.name}
          </AppText>
          <AppText variant="small" numberOfLines={1}>
            {describe(tpl)}
          </AppText>
        </View>
        <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
          {amount(tpl, hidden)}
        </AppText>
      </Pressable>
      {onMenu ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('templates.optionsFor', { name: tpl.name })}
          hitSlop={8}
          onPress={onMenu}
          style={{ paddingLeft: 10, paddingVertical: 10 }}
        >
          <Icon name="more" color={colors.muted} size={19} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** A starred template on the favorites rail (design .tpCard). */
export function FavoriteCard({
  tpl,
  hidden,
  onPress,
}: {
  tpl: Template;
  hidden: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const amount = useAmountText();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        width: 138,
        padding: 13,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: pressed ? colors.pressedBorder : colors.line,
        backgroundColor: pressed ? colors.pressedBg : colors.paper,
      })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <TemplateMark d={kinded(tpl)} size={36} />
        <Icon name="star" color={colors.tints.gold.fg} size={17} />
      </View>
      <AppText variant="bodyStrong" numberOfLines={1} style={{ marginTop: 10, fontSize: 14 }}>
        {tpl.name}
      </AppText>
      <AppText variant="bodyStrong" style={{ fontSize: 15 }}>
        {amount(tpl, hidden)}
      </AppText>
      <AppText variant="small" numberOfLines={1}>
        {tpl.account?.name ?? t('templates.chooseAccount')}
      </AppText>
    </Pressable>
  );
}

/** Mark, name and kind above a template's sub-pages (design .tpTitle). */
export function TemplateTitle({ d, name, sub }: { d: Kinded; name: string; sub: string }) {
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 6, marginBottom: 6 }}
    >
      <TemplateMark d={d} size={44} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 16 }}>
          {name}
        </AppText>
        <AppText variant="small">{sub}</AppText>
      </View>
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

type Pick = 'account' | 'to' | 'person' | 'fund' | 'amount' | 'policy' | 'collection' | null;

/**
 * The fields of a template (setup: defaults, "Ask me each time" allowed) or of one use of it
 * (design fields): gift direction, amount, person, accounts, fund, labels, note.
 */
export function TemplateFields({
  d,
  set,
  setup,
  focus,
  error,
}: {
  d: Draft;
  set: (d: Draft) => void;
  setup?: boolean;
  focus?: Parameters<typeof LabelFields>[0]['focus'];
  error?: string;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { accounts } = useAccounts();
  const { people } = usePeople();
  const { funds } = useFunds();
  const { profile } = useActiveProfile();
  const [pick, setPick] = useState<Pick>(null);
  const [pending, setPending] = useState('');
  const [amountError, setAmountError] = useState(false);
  const currency = d.account?.currency ?? profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const transfer = d.kind === 'transfer';
  const gift = d.kind === 'gift';
  const ask = t('templates.askEachTime');
  const balance = (a: Account) =>
    t('templates.balance', { amount: money(Number(a.currentBalance ?? 0)) });
  const accountField = (key: 'account' | 'to', label: string) => {
    const a = d[key];
    return (
      <SelectField
        label={label}
        value={a?.name ?? (setup ? ask : t('accounts.choose'))}
        leading={a ? <Token {...lookOf(a)} size={36} iconSize={20} /> : undefined}
        suffix={a && !setup ? balance(a) : undefined}
        onPress={() => setPick(key)}
      />
    );
  };

  return (
    <View>
      {gift ? (
        <View style={{ marginTop: 14 }}>
          <Chips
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
            spread
          />
        </View>
      ) : null}
      {setup ? (
        <SelectField
          label={t('templates.amount')}
          value={d.amount ? money(Number(d.amount)) : t('templates.enterEachTime')}
          leading={<Token icon="coin" tint="gold" size={36} iconSize={20} />}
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
        <SelectField
          label={t(d.received ? 'templates.from' : 'templates.to')}
          value={d.person?.name ?? (setup ? ask : t('templates.choosePerson'))}
          leading={d.person ? <PersonAvatar person={d.person} size={36} /> : undefined}
          onPress={() => setPick('person')}
        />
      ) : null}
      {accountField(
        'account',
        t(isIncoming(d) ? 'tx.receiveIn' : transfer ? 'templates.fromAccount' : 'tx.payFrom'),
      )}
      {transfer ? (
        accountField('to', t('templates.toAccount'))
      ) : (
        <SelectField
          label={t('accounts.optional', { label: t('templates.fund') })}
          value={d.fund?.name ?? t('templates.unallocated')}
          leading={d.fund ? <FundMark fund={d.fund} size={36} /> : undefined}
          onPress={() => setPick('fund')}
        />
      )}
      <LabelFields
        entry={entryOf(d)}
        value={d.labels}
        onChange={(labels) =>
          set({ ...d, labels, ...(setup && labels.collection ? { policy: 'specific' } : {}) })
        }
        focus={setup ? undefined : focus}
        collectionSlot={
          setup ? (
            <SelectField
              label={t('collections.one')}
              value={d.labels.collection?.name ?? t(`templates.policies.${d.policy}`)}
              leading={
                d.labels.collection ? (
                  <CollectionThumb c={d.labels.collection} size={36} />
                ) : (
                  <Token
                    icon={d.policy === 'focus' ? 'focus' : 'folder'}
                    tint="lilac"
                    size={36}
                    iconSize={20}
                  />
                )
              }
              onPress={() => setPick('policy')}
            />
          ) : undefined
        }
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.note') })}
        value={d.note}
        onChangeText={(note) => set({ ...d, note })}
        placeholder={t('tx.notePlaceholder')}
        maxLength={100}
      />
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
        leadingOf={(a) => <Token {...lookOf(a)} size={36} iconSize={20} />}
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
        leadingOf={(p) => <PersonAvatar person={p} size={36} />}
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
        leadingOf={(f) => <FundMark fund={f} size={36} />}
        selected={d.fund?.id}
        none={{ label: t('templates.unallocated'), onPick: () => set({ ...d, fund: null }) }}
        onPick={(fund) => set({ ...d, fund })}
      />

      <BottomSheet
        visible={pick === 'amount'}
        onClose={() => setPick(null)}
        title={t('templates.defaultAmount')}
      >
        <AppText tone="muted">{t('templates.defaultAmountLead')}</AppText>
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
          <ListRow
            key={p}
            leading={
              <Token
                icon={p === 'focus' ? 'focus' : p === 'specific' ? 'folder' : 'close'}
                tint={p === 'focus' ? 'mint' : p === 'specific' ? 'lilac' : 'stone'}
                size={38}
              />
            }
            title={t(`templates.policies.${p}`)}
            subtitle={t(`templates.policyHints.${p}`)}
            trailing={
              <Icon
                name={d.policy === p ? 'check' : 'next'}
                color={d.policy === p ? colors.green : colors.muted}
                size={18}
              />
            }
            onPress={() => {
              if (p === 'specific') return setPick('collection');
              set({ ...d, policy: POLICIES[i], labels: { ...d.labels, collection: null } });
              setPick(null);
            }}
          />
        ))}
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
      <BottomSheet visible={visible && !ask} onClose={onClose} title={tpl.name}>
        <PersonOption
          first
          icon="play"
          tint="mint"
          label={t('templates.use')}
          onPress={() => go(onUse)}
        />
        <PersonOption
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
        <PersonOption
          icon="archive"
          tint="rose"
          label={t('templates.archive')}
          onPress={() => setConfirm('archive')}
        />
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
