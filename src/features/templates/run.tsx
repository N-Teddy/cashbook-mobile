import { router } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { api, type Template, type Transaction } from '@/api';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { useAccounts } from '@/features/accounts';
import { isOpen, useFocusCollection } from '@/features/collections';
import { useFundShares, useFunds } from '@/features/funds';
import { Panel } from '@/features/home/ui';
import { useCategories, useTags } from '@/features/labels';
import { usePeople } from '@/features/people';
import { Line, PersonConfirm } from '@/features/people/ui';
import { Ring } from '@/features/profiles/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatMoney, toIsoDate } from '@/lib/format';
import {
  amountOf,
  type Draft,
  draftOf,
  executeBody,
  heldFor,
  isIncoming,
  problems,
  ready,
  remember,
  repeated,
  type Shares,
  short,
  templateBody,
} from './index';
import { DraftLines, TemplateMark, toneOf } from './ui';

export type Step = 'fix' | 'entry' | 'low' | 'review' | 'done';

/** One use of a template, filled in with today's accounts, people and focus, and where it starts (design resolve / use). */
export function useStart(tpl?: Template) {
  const { accounts } = useAccounts(true);
  const { people } = usePeople(true);
  const { funds } = useFunds(true);
  const { shares } = useFundShares();
  const tags = useTags();
  const categories = useCategories();
  const { focus } = useFocusCollection();
  const [start, setStart] = useState<{ tpl: Template; d: Draft; step: Step }>();
  const started = useRef<string>(undefined);

  // Once everything it reads is in; not again when a list reloads.
  useEffect(() => {
    if (!tpl || started.current === tpl.id) return;
    if (!accounts || !people || !funds || !shares || !tags.items) return;
    if (!categories.items || focus === undefined) return;
    started.current = tpl.id;
    const d = draftOf(tpl, { accounts, people, funds, tags: tags.items });
    if (tpl.collectionPolicy === 'focus' && focus && isOpen(focus))
      d.labels = { ...d.labels, collection: focus };
    const open = accounts.filter((a) => !a.archivedAt);
    if (!d.account && open.length === 1) d.account = open[0];
    const step: Step = problems(d, categories.items, tags.items).length
      ? 'fix'
      : !ready(d)
        ? 'entry'
        : short(d, shares)
          ? 'low'
          : 'review';
    setStart({ tpl, d, step });
  }, [tpl, accounts, people, funds, shares, tags.items, categories.items, focus]);

  return { start: start?.tpl === tpl ? start : undefined, shares, focus };
}

/** Records a use, asking first when the same one was just recorded (design record / tpDuplicate). */
export function useRecord(onDone: (tx: Transaction) => void) {
  const { t, lang } = useI18n();
  const { submit, busy } = useSubmit();
  const { focus } = useFocusCollection();
  const [again, setAgain] = useState<{ txId: string; tpl: Template; d: Draft; go: () => void }>();

  const record = async (
    tpl: Template,
    d: Draft,
    { day, update, confirmed }: { day: string; update?: boolean; confirmed?: boolean },
  ) => {
    const previous = repeated(tpl.id, d, day);
    if (!confirmed && previous)
      return setAgain({
        txId: previous,
        tpl,
        d,
        go: () => record(tpl, d, { day, update, confirmed: true }),
      });
    setAgain(undefined);
    // Today keeps the time of day so entries stay in the order they were made.
    const date = day === toIsoDate(new Date()) ? new Date().toISOString() : day;
    const r = await submit(
      () =>
        api.post('/templates/{id}/execute', {
          params: { id: tpl.id },
          body: executeBody(d, date) as never,
        }),
      { quiet: true },
    );
    if (!r.ok) return;
    remember(tpl.id, d, day, r.data.id);
    if (update) {
      // A collection changed by hand stops following Focus Mode (design record s.update).
      const auto = tpl.collectionPolicy === 'focus' ? (focus?.id ?? null) : tpl.collectionId;
      const changed = (d.labels.collection?.id ?? null) !== auto;
      const body = templateBody({
        ...d,
        name: tpl.name,
        favorite: tpl.favorite,
        policy: changed ? (d.labels.collection ? 'specific' : 'none') : tpl.collectionPolicy,
        labels:
          !changed && tpl.collectionPolicy !== 'specific'
            ? { ...d.labels, collection: null }
            : d.labels,
      });
      await api
        .patch('/templates/{id}', { params: { id: tpl.id }, body: body as never })
        .catch(report);
    }
    onDone(r.data);
  };

  const question = again ? (
    <PersonConfirm
      visible
      onClose={() => setAgain(undefined)}
      busy={busy}
      icon="warn"
      tint="gold"
      title={t('templates.alreadyTitle')}
      text={t('templates.duplicateText', {
        name: again.tpl.name,
        amount: formatMoney(amountOf(again.d), again.d.account?.currency ?? '', lang),
        account: again.d.account?.name ?? '',
      })}
      action={t('templates.recordAgain')}
      onConfirm={again.go}
      other={{
        label: t('templates.viewPrevious'),
        onPress: () => {
          setAgain(undefined);
          router.push({ pathname: '/transactions/[id]', params: { id: again.txId } });
        },
      }}
    />
  ) : null;
  return { record, busy, question };
}

/** What the accounts and the fund hold once a use is recorded (design after). */
export function AfterLines({ d, shares }: { d: Draft; shares?: Shares }) {
  const { t, lang } = useI18n();
  if (!d.account) return null;
  const value = amountOf(d);
  const money = (v: number) => formatMoney(v, d.account?.currency ?? '', lang);
  const change = isIncoming(d) ? value : -value;
  return (
    <>
      <Line
        label={t('templates.balanceAfter')}
        value={money(Number(d.account.currentBalance ?? 0) + change)}
      />
      {d.fund && shares ? (
        <Line label={t('templates.fundAfter')} value={money(heldFor(d, shares) + change)} />
      ) : null}
      {d.to ? (
        <Line
          label={t('templates.destinationAfter')}
          value={money(Number(d.to.currentBalance ?? 0) + value)}
        />
      ) : null}
    </>
  );
}

/**
 * Uses a template from a list (design use / tpQuick): a sheet to confirm when nothing is missing,
 * the page to complete it otherwise. `use` starts one; `sheet` goes on the screen.
 */
export function useTemplateSheet(from?: 'quick'): {
  use: (tpl: Template) => void;
  sheet: ReactNode;
} {
  const [tpl, setTpl] = useState<Template>();
  const close = useCallback(() => setTpl(undefined), []);
  return {
    use: setTpl,
    sheet: tpl ? <QuickUse key={tpl.id} tpl={tpl} from={from} onClose={close} /> : null,
  };
}

function QuickUse({ tpl, from, onClose }: { tpl: Template; from?: 'quick'; onClose: () => void }) {
  const { t, lang } = useI18n();
  const { start, shares } = useStart(tpl);
  const [shown, setShown] = useState(true);
  const open = useCallback(
    (params: { edit?: '1'; done?: string }) => {
      onClose();
      router.push({
        pathname: '/templates/use',
        params: { id: tpl.id, ...(from ? { from } : {}), ...params },
      });
    },
    [tpl.id, from, onClose],
  );
  const { record, busy, question } = useRecord((tx) => open({ done: tx.id }));
  const ask = !!start && start.step === 'review';
  const elsewhere = !!start && !ask;
  useEffect(() => {
    if (elsewhere) open({});
  }, [elsewhere, open]);

  if (!start || !ask) return null;
  const { d } = start;
  const look = { ...d, category: d.labels.category };
  return (
    <>
      <BottomSheet
        visible={shown}
        onClose={() => {
          setShown(false);
          onClose();
        }}
      >
        <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 18 }}>
          <Ring color={`${toneOf(look)}6b`} gap={5}>
            <TemplateMark d={look} size={58} />
          </Ring>
          <AppText variant="heading" center style={{ marginTop: 16, fontSize: 18 }}>
            {tpl.name}
          </AppText>
          <AppText
            variant="title"
            center
            style={{ fontSize: 28, lineHeight: 36, fontVariant: ['tabular-nums'] }}
          >
            {formatMoney(amountOf(d), d.account?.currency ?? '', lang)}
          </AppText>
        </View>
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <DraftLines
            d={d}
            date={t('accounts.today')}
            extra={<AfterLines d={d} shares={shares} />}
          />
        </Panel>
        <View style={{ marginTop: 16, gap: 6 }}>
          <Button
            label={t(`templates.record.${d.kind}`)}
            loading={busy}
            onPress={() => record(tpl, d, { day: toIsoDate(new Date()) })}
          />
          <Button
            kind="link"
            label={t('templates.editDetails')}
            onPress={() => open({ edit: '1' })}
          />
        </View>
      </BottomSheet>
      {question}
    </>
  );
}
