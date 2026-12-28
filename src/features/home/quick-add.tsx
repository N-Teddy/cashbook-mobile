import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Person, type Template } from '@/api';
import type { IconName } from '@/components/icon';
import {
  AppText,
  BackButton,
  BottomSheet,
  Button,
  EmptyState,
  ListOutline,
  SearchField,
} from '@/components/ui';
import { useTags } from '@/features/labels';
import { Segment } from '@/features/labels/ui';
import { matchesPerson } from '@/features/people';
import { FacesArt, PersonOption, PersonRow } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { arrange, frequent, NO_FILTERS } from '@/features/templates';
import { useTemplateSheet } from '@/features/templates/run';
import { TemplateRows } from '@/features/templates/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { type Tint, useHomePrefs } from './index';
import { Panel, SectionLine, Shortcut } from './ui';

const record = (kind: 'income' | 'expense') => () =>
  router.push({ pathname: '/transactions/record', params: { kind } });

/** Lending and borrowing are recorded with a person: the sheet asks who before the entry opens. */
export type Loan = 'lend' | 'borrow';

// A loan started here comes back to its list of people: Back on the entry, or several contacts added.
let wanted: Loan | null = null;
const openers = new Set<() => void>();
export function reopenLoan(kind: Loan) {
  wanted = kind;
  for (const open of openers) open();
}
export function onLoanWanted(open: () => void) {
  openers.add(open);
  return () => {
    openers.delete(open);
  };
}

const ENTRIES: { key: TKey; icon: IconName; tint: Tint; open?: () => void; loan?: Loan }[] = [
  { key: 'quickAdd.income', icon: 'incoming', tint: 'mint', open: record('income') },
  { key: 'quickAdd.expense', icon: 'outgoing', tint: 'rose', open: record('expense') },
  {
    key: 'quickAdd.transfer',
    icon: 'swap',
    tint: 'sky',
    open: () => router.push('/accounts/transfer'),
  },
  {
    key: 'quickAdd.deposit',
    icon: 'coin',
    tint: 'gold',
    open: () => router.push({ pathname: '/funds/move', params: { kind: 'deposit' } }),
  },
  { key: 'quickAdd.lend', icon: 'user', tint: 'lilac', loan: 'lend' },
  { key: 'quickAdd.borrow', icon: 'people', tint: 'stone', loan: 'borrow' },
];

/**
 * Who a loan is with, in the same sheet (design pLendTo / pBorrowFrom / pWhoMany / pWhoNone /
 * pWhoNew / pWhoFirst). `people`: null when they could not be loaded.
 */
function LoanPeople({
  kind,
  people,
  onBack,
  onClose,
  onRetry,
}: {
  kind: Loan;
  people: Person[] | null | undefined;
  onBack: () => void;
  onClose: () => void;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);
  const typed = name.trim();
  const go = (fn: () => void) => {
    onClose();
    fn();
  };
  const add = (pathname: '/people/contacts' | '/people/form', named?: string) =>
    go(() => router.push({ pathname, params: { next: kind, ...(named ? { name: named } : {}) } }));
  const ways = (
    <>
      <PersonOption
        first
        icon="address"
        tint="mint"
        label={t('people.fromContacts')}
        desc={t('quickAdd.contactsDesc')}
        onPress={() => add('/people/contacts')}
      />
      <PersonOption
        icon="edit"
        tint="gold"
        label={t('people.addManually')}
        desc={t('quickAdd.manualDesc')}
        onPress={() => add('/people/form')}
      />
    </>
  );
  const head = (title: string, sub: string, back: () => void, label: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
      <BackButton onPress={back} label={label} />
      <View style={{ flex: 1 }}>
        <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 23 }}>
          {title}
        </AppText>
        <AppText style={{ fontSize: 14, marginTop: 3 }}>{sub}</AppText>
      </View>
    </View>
  );

  if (people && !people.length)
    return (
      <>
        <FacesArt faces={[3, 0, 2]} />
        <AppText variant="heading" center style={{ fontSize: 23, marginBottom: 12 }}>
          {t('quickAdd.firstTitle')}
        </AppText>
        <AppText center style={{ marginBottom: 10 }}>
          {t(kind === 'lend' ? 'quickAdd.firstLend' : 'quickAdd.firstBorrow')}
        </AppText>
        {ways}
        <Button kind="link" label={t('quickAdd.notNow')} onPress={onClose} />
      </>
    );
  if (adding)
    return (
      <>
        {head(
          t('quickAdd.newPerson'),
          t(kind === 'lend' ? 'quickAdd.thenLend' : 'quickAdd.thenBorrow'),
          () => setAdding(false),
          t('quickAdd.backToList'),
        )}
        {ways}
      </>
    );
  const found = people?.filter((p) => matchesPerson(p, name)) ?? [];
  return (
    <>
      {head(
        t(kind === 'lend' ? 'quickAdd.lendTo' : 'quickAdd.borrowFrom'),
        t(`people.kindDesc.${kind}`),
        onBack,
        t('quickAdd.backToKinds'),
      )}
      {people === null ? (
        <EmptyState
          icon="warn"
          title={t('home.loadFailed')}
          action={<Button kind="secondary" label={t('common.retry')} onPress={onRetry} />}
        />
      ) : (
        <>
          {people && people.length > 5 ? (
            <View style={{ marginBottom: 4 }}>
              <SearchField
                value={name}
                onChangeText={setName}
                placeholder={t('quickAdd.searchPeople')}
              />
            </View>
          ) : null}
          <PersonOption
            first
            icon="addFriend"
            tint="mint"
            label={typed ? t('quickAdd.addNamed', { name: typed }) : t('quickAdd.newPerson')}
            desc={t(typed ? 'quickAdd.addNamedDesc' : 'quickAdd.newPersonDesc')}
            onPress={() => (typed ? add('/people/form', typed) : setAdding(true))}
          />
          {!people ? (
            <ListOutline onRetry={onRetry} />
          ) : found.length ? (
            <Panel style={{ paddingHorizontal: 15, borderRadius: 22, marginTop: 8 }}>
              {found.map((p, i) => (
                <PersonRow
                  key={p.id}
                  first={i === 0}
                  person={p}
                  currency={profile?.currency ?? ''}
                  hidden={hidden}
                  onPress={() =>
                    go(() =>
                      router.push({
                        pathname: '/people/record',
                        params: { id: p.id, kind, from: 'quick' },
                      }),
                    )
                  }
                />
              ))}
            </Panel>
          ) : (
            <AppText center style={{ marginTop: 26, marginBottom: 12 }}>
              {t('quickAdd.noneCalled', { name: typed })}
            </AppText>
          )}
        </>
      )}
    </>
  );
}

/**
 * The + in the tab bar (design "quickAdd" / tpChooser / tpTab): kinds of entry, the most used
 * templates, and a Templates tab to record from any template.
 */
export function QuickAdd({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { hidden } = useHomePrefs();
  const tags = useTags();
  const [tab, setTab] = useState<'new' | 'templates'>('new');
  const [templates, setTemplates] = useState<Template[]>();
  const [query, setQuery] = useState('');
  const [loan, setLoan] = useState<Loan | null>(null);
  const [people, setPeople] = useState<Person[] | null>();

  const loadPeople = () => {
    setPeople(undefined);
    api.get('/people', { query: { includeArchived: false } }).then(
      (r) => setPeople(r.data),
      (e) => {
        report(e);
        setPeople(null);
      },
    );
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: loads once each time the sheet opens
  useEffect(() => {
    if (!visible) return;
    setTab('new');
    setQuery('');
    setLoan(wanted);
    wanted = null;
    api.get('/templates').then((r) => setTemplates(r.data), report);
    loadPeople();
  }, [visible]);

  const go = (fn: () => void) => {
    onClose();
    fn();
  };
  const start = useTemplateSheet('quick');
  const rows = (list: Template[]) => (
    <TemplateRows items={list} hidden={hidden} onPress={(x) => go(() => start.use(x))} />
  );
  const recent = frequent(templates ?? []);
  const found = arrange(templates ?? [], NO_FILTERS, query, tags.items);

  return (
    <>
      {start.sheet}
      <BottomSheet
        visible={visible}
        onClose={onClose}
        title={loan ? undefined : t('quickAdd.title')}
      >
        {loan ? (
          <LoanPeople
            kind={loan}
            people={people}
            onBack={() => setLoan(null)}
            onClose={onClose}
            onRetry={loadPeople}
          />
        ) : (
          <>
            <Segment
              items={['new', 'templates'] as const}
              value={tab}
              label={(k) => t(k === 'new' ? 'templates.chooserNew' : 'templates.chooserTemplates')}
              onChange={setTab}
            />
            {tab === 'new' ? (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    rowGap: 13,
                    marginTop: 18,
                    marginBottom: 10,
                  }}
                >
                  {ENTRIES.map((e) => (
                    <Shortcut
                      key={e.key}
                      icon={e.icon}
                      tint={e.tint}
                      label={t(e.key)}
                      onPress={() => (e.loan ? setLoan(e.loan) : e.open && go(e.open))}
                    />
                  ))}
                </View>
                {recent.length ? (
                  <>
                    <SectionLine
                      title={t('templates.frequent')}
                      link={t('templates.viewAll')}
                      onLink={() => setTab('templates')}
                    />
                    {rows(recent)}
                  </>
                ) : null}
              </>
            ) : (
              <>
                <View style={{ height: 14 }} />
                <SearchField
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('templates.searchHint')}
                />
                <View style={{ marginTop: 12 }}>
                  {found.length ? (
                    rows(found)
                  ) : templates ? (
                    <EmptyState
                      art="slips"
                      title={t('templates.noneHere')}
                      text={t('templates.noneHereText')}
                    />
                  ) : null}
                </View>
                <Button
                  kind="link"
                  label={t('templates.manage')}
                  onPress={() => go(() => router.push('/templates'))}
                />
              </>
            )}
          </>
        )}
      </BottomSheet>
    </>
  );
}
