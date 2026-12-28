import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { api, type Template, type TemplateKind, type Transaction } from '@/api';
import { AppText, Button, ListOutline, TextField, ToggleRow } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { useFunds } from '@/features/funds';
import { Desk, FlowHead } from '@/features/home/desk';
import { useCategories, useTags } from '@/features/labels';
import { usePeople } from '@/features/people';
import {
  type Draft,
  draftOf,
  FORM_STEPS,
  freshDraft,
  IDEAS,
  KINDS,
  templateBody,
} from '@/features/templates';
import { TemplateFields, TemplateHero, useKindLabel } from '@/features/templates/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';

type Params = { id?: string; type?: string; copy?: string; idea?: string; from?: string };

/**
 * Template setup (design tpExpense / tpIncome / tpGift / tpTransfer / tpAmount / tpAccount /
 * tpFund / tpPerson / tpFocus / tpSpecific / tpEdit / tpCopy / tpFrom). ?id edits, ?copy
 * duplicates, ?type or ?idea starts a new one, ?from saves a transaction as a template.
 */
export default function TemplateForm() {
  const p = useLocalSearchParams<Params>();
  const { t } = useI18n();
  const { accounts } = useAccounts(true);
  const { people } = usePeople(true);
  const { funds } = useFunds(true);
  const tags = useTags();
  const categories = useCategories();
  const { submit, busy } = useSubmit();
  const [d, setD] = useState<Draft>();
  const [error, setError] = useState<string>();
  const [unnamed, setUnnamed] = useState(false);
  const kind = useKindLabel();
  const started = useRef(false);
  const source = p.id ?? p.copy;

  // Build the draft once, when the lists it reads are in.
  useEffect(() => {
    if (started.current || !accounts || !people || !funds || !tags.items || !categories.items)
      return;
    started.current = true;
    const lists = { accounts, people, funds, tags: tags.items };
    if (source)
      api.get('/templates/{id}', { params: { id: source } }).then((r) => {
        const draft = draftOf(r.data, lists);
        setD(
          p.copy
            ? { ...draft, name: `${draft.name} ${t('templates.copySuffix')}`, favorite: false }
            : draft,
        );
      }, report);
    else if (p.from)
      api
        .get('/transactions/{id}', { params: { id: p.from } })
        .then((r) => setD(fromTransaction(r.data, lists)), report);
    else {
      const idea = IDEAS.find((x) => x.key === p.idea);
      const draft = freshDraft(
        idea?.kind ??
          (KINDS.includes(p.type as TemplateKind) ? (p.type as TemplateKind) : 'expense'),
      );
      if (idea) {
        draft.name = t(`templates.ideas.${idea.key}`);
        draft.labels = {
          ...draft.labels,
          category: categories.items.find((c) => c.slug === idea.category) ?? null,
        };
        if (idea.specific) draft.policy = 'none';
      }
      const only = accounts.filter((a) => !a.archivedAt);
      if (only.length === 1) draft.account = only[0];
      setD(draft);
    }
  }, [
    accounts,
    people,
    funds,
    tags.items,
    categories.items,
    source,
    p.copy,
    p.from,
    p.idea,
    p.type,
    t,
  ]);

  if (!d)
    return (
      <Desk title={t('templates.new')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const editing = !!p.id;
  const save = async () => {
    if (!d.name.trim()) return setUnnamed(true);
    if (d.kind === 'transfer' && d.account && d.to?.id === d.account.id)
      return setError(t('templates.errors.sameAccount'));
    const body = templateBody(d) as never;
    const r = await submit(
      () =>
        editing
          ? api.patch('/templates/{id}', { params: { id: p.id as string }, body })
          : api.post('/templates', { body }),
      { quiet: true },
    );
    if (!r.ok) return;
    router.replace({
      pathname: '/templates/[id]',
      params: { id: (r.data as Template).id, saved: editing ? 'edit' : 'new' },
    });
  };

  const fresh = !editing && !p.copy && !p.from;
  return (
    <Desk
      title={t(
        editing
          ? 'templates.editTitle'
          : p.copy
            ? 'templates.duplicateTitle'
            : p.from
              ? 'templates.fromTitle'
              : 'templates.new',
      )}
      onBack={() => router.back()}
      heading={
        fresh ? (
          <FlowHead
            title={t(`templates.formHeads.${d.kind}`)}
            steps={FORM_STEPS}
            n={2}
            onBack={() => router.back()}
          />
        ) : undefined
      }
      float
      footer={
        <Button
          label={t(editing ? 'accounts.save' : 'templates.save')}
          loading={busy}
          onPress={save}
        />
      }
    >
      <TemplateHero d={d} name={d.name} sub={t('templates.kindTemplate', { kind: kind(d) })} />
      <TextField
        label={t('templates.name')}
        value={d.name}
        onChangeText={(name) => {
          setD({ ...d, name });
          setError(undefined);
          setUnnamed(false);
        }}
        error={unnamed ? t('templates.errors.name') : undefined}
        placeholder={t('templates.namePlaceholder')}
        maxLength={100}
      />
      {p.from ? (
        <AppText variant="small" style={{ marginTop: 8 }}>
          {t('templates.fromLead')}
        </AppText>
      ) : null}
      <TemplateFields
        d={d}
        set={(next) => {
          setD(next);
          setError(undefined);
        }}
        setup
        error={error}
      />
      <ToggleRow
        card
        title={t('templates.addFavorite')}
        text={t('templates.addFavoriteHint')}
        value={d.favorite}
        onChange={(favorite) => setD({ ...d, favorite })}
      />
    </Desk>
  );
}

/** "Save as template" from an entry: its kind, amount, account, person and labels. */
function fromTransaction(
  tx: Transaction,
  lists: { accounts: NonNullable<Draft['account']>[] },
): Draft {
  const kind: TemplateKind = KINDS.includes(tx.type as TemplateKind)
    ? (tx.type as TemplateKind)
    : 'expense';
  const amount = Number(tx.amount);
  return {
    ...freshDraft(kind),
    name: tx.description || tx.category?.name || '',
    // Gifts: received ones are stored negative (API sign convention).
    received: kind === 'gift' && amount < 0,
    amount: String(Math.abs(amount)),
    account: lists.accounts.find((a) => a.id === tx.accountId) ?? null,
    person: (tx.people?.[0] as Draft['person']) ?? null,
    labels: {
      category: tx.category,
      tags: tx.tags ?? [],
      place: tx.place ?? null,
      collection: tx.collection ?? null,
    },
    policy: tx.collection ? 'specific' : 'focus',
    note: '',
  };
}
