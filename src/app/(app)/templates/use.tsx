import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { api, type Template, type Transaction } from '@/api';
import { SpotArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  Button,
  ListRow,
  PickerSheet,
  Screen,
  SelectField,
  Toggle,
} from '@/components/ui';
import { recentDays, useAccounts, useStepBack } from '@/features/accounts';
import { isOpen, useFocusCollection } from '@/features/collections';
import { useFunds } from '@/features/funds';
import { Desk } from '@/features/home/desk';
import { Panel, SectionLine, Token } from '@/features/home/ui';
import { useCategories, useTags } from '@/features/labels';
import { usePeople } from '@/features/people';
import { Line, PersonConfirm } from '@/features/people/ui';
import {
  amountOf,
  type Draft,
  draftOf,
  executeBody,
  isIncoming,
  problems,
  ready,
  remember,
  repeated,
  short,
  templateBody,
  without,
} from '@/features/templates';
import {
  DraftLines,
  TemplateFields,
  TemplateMark,
  TemplateTitle,
  useKindLabel,
} from '@/features/templates/ui';
import { Receipt } from '@/features/transactions/ui';
import { report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

type Step = 'fix' | 'entry' | 'low' | 'review' | 'done';

/**
 * One use of a template (design tpQuick / tpVariable / tpMissing / tpBoth / tpOnce / tpKeep /
 * tpReview / tpDone / tpFix / tpLow / tpFundLow / tpDuplicate / tpFocused). Opens on the review
 * when nothing is missing, on the form otherwise. ?from=quick comes from the + sheet.
 */
export default function UseTemplate() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const { t } = useI18n();
  const { accounts } = useAccounts(true);
  const { people } = usePeople(true);
  const { funds } = useFunds(true);
  const tags = useTags();
  const categories = useCategories();
  const { focus } = useFocusCollection();
  const [tpl, setTpl] = useState<Template>();
  const [start, setStart] = useState<{ d: Draft; step: Step }>();
  const started = useRef(false);

  useEffect(() => {
    api.get('/templates/{id}', { params: { id } }).then((r) => setTpl(r.data), report);
  }, [id]);

  // Resolve the draft once everything it reads is in (design resolve / use).
  useEffect(() => {
    if (started.current || !tpl || !accounts || !people || !funds || !tags.items) return;
    if (!categories.items || focus === undefined) return;
    started.current = true;
    const d = draftOf(tpl, { accounts, people, funds, tags: tags.items });
    if (tpl.collectionPolicy === 'focus' && focus && isOpen(focus))
      d.labels = { ...d.labels, collection: focus };
    const open = accounts.filter((a) => !a.archivedAt);
    if (!d.account && open.length === 1) d.account = open[0];
    const step: Step = problems(d, categories.items, tags.items).length
      ? 'fix'
      : !ready(d)
        ? 'entry'
        : short(d)
          ? 'low'
          : 'review';
    setStart({ d, step });
  }, [tpl, accounts, people, funds, tags.items, categories.items, focus]);

  if (!tpl || !start)
    return (
      <Desk title={t('templates.use')} onBack={() => router.back()}>
        {null}
      </Desk>
    );
  return <Flow tpl={tpl} initial={start.d} first={start.step} quick={from === 'quick'} />;
}

function Flow({
  tpl,
  initial,
  first,
  quick,
}: {
  tpl: Template;
  initial: Draft;
  first: Step;
  quick: boolean;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const tags = useTags();
  const categories = useCategories();
  const { focus } = useFocusCollection();
  const { submit, busy } = useSubmit();
  const kind = useKindLabel();
  const [d, setD] = useState(initial);
  const [step, setStep] = useState<Step>(first);
  const [update, setUpdate] = useState(false);
  const [error, setError] = useState<string>();
  const [pickDay, setPickDay] = useState(false);
  const [again, setAgain] = useState<string>();
  const [saved, setSaved] = useState<Transaction>();
  const days = useMemo(() => recentDays(), []);
  const [day, setDay] = useState(days[0]);
  const toEntry = useCallback(() => setStep('entry'), []);
  useStepBack(step === 'review' || step === 'low' || step === 'fix', toEntry);

  const issues = problems(d, categories.items, tags.items);
  const currency = d.account?.currency ?? tpl.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const value = amountOf(d);
  const incoming = isIncoming(d);
  const dayLabel = (x: string) =>
    x === days[0]
      ? t('accounts.today')
      : x === days[1]
        ? t('accounts.yesterday')
        : formatDate(x, lang, 'full');
  const leave = () => (quick ? router.dismissTo('/') : router.back());
  const sub = kind(d);
  const look = { ...d, category: d.labels.category };
  const title = <TemplateTitle d={look} name={tpl.name} sub={sub} />;
  const updateRow = (
    <ListRow
      title={t('templates.updateToo')}
      subtitle={t('templates.updateTooHint')}
      trailing={<Toggle label={t('templates.updateToo')} value={update} onChange={setUpdate} />}
      onPress={() => setUpdate(!update)}
    />
  );

  const validate = () => {
    if (issues.length) return setStep('fix');
    if (!ready(d))
      return setError(
        t(
          value <= 0
            ? 'tx.errors.amount'
            : !d.account
              ? 'templates.errors.account'
              : d.kind === 'gift'
                ? 'templates.errors.person'
                : 'templates.errors.sameAccount',
        ),
      );
    setError(undefined);
    setStep(short(d) ? 'low' : 'review');
  };

  const record = async (confirmed = false) => {
    const previous = repeated(tpl.id, d, day);
    if (!confirmed && previous) return setAgain(previous);
    setAgain(undefined);
    // Today keeps the time of day so entries stay in the order they were made.
    const date = day === days[0] ? new Date().toISOString() : day;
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
    setSaved(r.data);
    setStep('done');
  };

  const after = d.account ? (
    <>
      <Line
        label={t('templates.balanceAfter')}
        value={money(Number(d.account.currentBalance ?? 0) + (incoming ? value : -value))}
      />
      {d.to ? (
        <Line
          label={t('templates.destinationAfter')}
          value={money(Number(d.to.currentBalance ?? 0) + value)}
        />
      ) : null}
    </>
  ) : null;

  if (step === 'done' || step === 'review') {
    const done = step === 'done';
    const Frame = done ? Screen : Desk;
    return (
      <Frame
        title={t('templates.reviewTitle')}
        onBack={first === 'review' ? leave : toEntry}
        footer={
          done ? (
            <View style={{ gap: 6 }}>
              <Button
                label={t('tx.viewDetails')}
                onPress={() =>
                  saved &&
                  router.replace({ pathname: '/transactions/[id]', params: { id: saved.id } })
                }
              />
              <Button
                kind="link"
                label={t(quick ? 'nav.home' : 'templates.backToList')}
                onPress={() => (quick ? router.dismissTo('/') : router.dismissTo('/templates'))}
              />
            </View>
          ) : (
            <View style={{ gap: 6 }}>
              <Button
                label={t(`templates.record.${d.kind}`)}
                loading={busy}
                onPress={() => record()}
              />
              <Button kind="link" label={t('templates.editDetails')} onPress={toEntry} />
            </View>
          )
        }
      >
        <Receipt
          art={done ? <SpotArt name="check" size="done" /> : undefined}
          icon="list"
          tint="mint"
          mark={done ? undefined : <TemplateMark d={look} size={60} />}
          title={done ? t(`templates.recorded.${d.kind}`) : tpl.name}
          amount={money(value)}
          positive={incoming}
          sub={done ? tpl.name : sub}
        />
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <DraftLines d={d} date={dayLabel(day)} extra={done ? null : after} />
        </Panel>
        {update ? (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              marginTop: 12,
              padding: 12,
              borderRadius: 16,
              backgroundColor: colors.tints.mint.bg,
            }}
          >
            <Icon name="check" color={colors.tints.mint.fg} size={17} />
            <AppText style={{ fontWeight: '700', color: colors.tints.mint.fg }}>
              {t(done ? 'templates.updated' : 'templates.willUpdate')}
            </AppText>
          </View>
        ) : null}
        {again ? (
          <PersonConfirm
            visible
            onClose={() => setAgain(undefined)}
            busy={busy}
            icon="warn"
            tint="gold"
            title={t('templates.alreadyTitle')}
            text={t('templates.duplicateText', {
              name: tpl.name,
              amount: money(value),
              account: d.account?.name ?? '',
            })}
            action={t('templates.recordAgain')}
            onConfirm={() => record(true)}
            other={{
              label: t('templates.viewPrevious'),
              onPress: () => router.push({ pathname: '/transactions/[id]', params: { id: again } }),
            }}
          />
        ) : null}
      </Frame>
    );
  }

  if (step === 'fix' || step === 'low') {
    const fix = step === 'fix';
    const held = Number(d.account?.currentBalance ?? 0);
    return (
      <Desk
        title={t(fix ? 'templates.fixTitle' : 'templates.lowTitle')}
        onBack={fix ? leave : toEntry}
        footer={<Button label={t('templates.editTransaction')} onPress={toEntry} />}
      >
        {title}
        <AppText tone="muted" style={{ marginTop: 8, marginBottom: 4 }}>
          {fix
            ? t('templates.fixLead')
            : d.fund
              ? t('templates.lowFundLead', { fund: d.fund.name, account: d.account?.name ?? '' })
              : t('templates.lowLead', { account: d.account?.name ?? '' })}
        </AppText>
        {fix ? (
          <View>
            {issues.map((p) => (
              <ListRow
                key={`${p.key}-${p.name}`}
                leading={<Token icon="warn" tint="gold" size={36} iconSize={19} />}
                title={p.name}
                subtitle={t(`templates.problems.${p.key}`)}
                trailing={
                  <AppText style={{ color: colors.link, fontWeight: '700' }}>
                    {t('templates.remove')}
                  </AppText>
                }
                onPress={() => {
                  const next = without(d, p);
                  setD(next);
                  if (!problems(next, categories.items, tags.items).length) setStep('entry');
                }}
              />
            ))}
          </View>
        ) : (
          <>
            <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
              <Line first label={t('templates.amount')} value={money(value)} />
              <Line label={t('templates.available')} value={money(held)} />
              <Line label={t('templates.shortBy')} value={money(short(d))} />
            </Panel>
            <SectionLine title={t('templates.otherSource')} />
            <Button
              kind="secondary"
              icon="wallet"
              label={t('templates.changeAccount')}
              onPress={toEntry}
            />
          </>
        )}
        <View style={{ marginTop: 8 }}>{updateRow}</View>
      </Desk>
    );
  }

  return (
    <Desk
      title={t(value && d.account ? 'templates.editEntry' : 'templates.completeEntry')}
      onBack={leave}
      footer={<Button label={t('templates.reviewTitle')} onPress={validate} />}
    >
      {title}
      <TemplateFields
        d={d}
        set={(next) => {
          setD(next);
          setError(undefined);
        }}
        focus={focus}
        error={error}
      />
      <SelectField
        label={t('accounts.date')}
        value={dayLabel(day)}
        onPress={() => setPickDay(true)}
      />
      <View style={{ marginTop: 8 }}>{updateRow}</View>
      <PickerSheet<string>
        visible={pickDay}
        onClose={() => setPickDay(false)}
        title={t('accounts.date')}
        items={days}
        keyOf={(x) => x}
        labelOf={dayLabel}
        selected={day}
        onPick={setDay}
      />
    </Desk>
  );
}
