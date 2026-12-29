import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { api, type Template } from '@/api';
import { StageArt } from '@/art';
import { AppText, Button, ListOutline, PickRow, Screen, ToggleRow } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import type { CollectionRef } from '@/features/collections';
import { Desk } from '@/features/home/desk';
import { Panel, SectionLine, Token } from '@/features/home/ui';
import { useCategories, useTags } from '@/features/labels';
import { Line, PersonOption } from '@/features/people/ui';
import {
  amountOf,
  type Draft,
  heldFor,
  isIncoming,
  problems,
  ready,
  type Shares,
  short,
  without,
} from '@/features/templates';
import { AfterLines, type Step, useRecord, useStart } from '@/features/templates/run';
import {
  DraftLines,
  type Pick,
  TemplateFields,
  TemplateHero,
  TemplateMark,
  TemplateTitle,
  useKindLabel,
} from '@/features/templates/ui';
import { Receipt, SavedNote } from '@/features/transactions/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney, toIsoDate } from '@/lib/format';
import { useTheme } from '@/theme';

/**
 * One use of a template (design tpVariable / tpMissing / tpBoth / tpOnce / tpKeep / tpReview /
 * tpDone / tpFix / tpLow / tpFundLow / tpDuplicate / tpFocused). Opens where something is missing;
 * ?edit=1 comes from the confirm sheet's "Edit details", ?done= once that sheet recorded it, and
 * ?from=quick from the + sheet.
 */
export default function UseTemplate() {
  const p = useLocalSearchParams<{ id: string; from?: string; edit?: string; done?: string }>();
  const { t } = useI18n();
  const [tpl, setTpl] = useState<Template>();
  const { start, shares, focus } = useStart(tpl);

  useEffect(() => {
    api.get('/templates/{id}', { params: { id: p.id } }).then((r) => setTpl(r.data), report);
  }, [p.id]);

  if (!start)
    return p.done ? (
      <Screen>
        <ListOutline />
      </Screen>
    ) : (
      <Desk title={t('templates.use')} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );
  return (
    <Flow
      tpl={start.tpl}
      initial={start.d}
      first={p.done ? 'done' : p.edit ? 'entry' : start.step}
      recorded={p.done}
      quick={p.from === 'quick'}
      shares={shares}
      focus={focus}
    />
  );
}

function Flow({
  tpl,
  initial,
  first,
  recorded,
  quick,
  shares,
  focus,
}: {
  tpl: Template;
  initial: Draft;
  first: Step;
  recorded?: string;
  quick: boolean;
  shares?: Shares;
  focus?: CollectionRef | null;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const tags = useTags();
  const categories = useCategories();
  const kind = useKindLabel();
  const [d, setD] = useState(initial);
  const [step, setStep] = useState<Step>(first);
  const [update, setUpdate] = useState(false);
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(recorded);
  const [day, setDay] = useState(toIsoDate(new Date()));
  const [picking, setPicking] = useState<Pick>(null);
  const { record, busy, question } = useRecord((tx) => {
    setSaved(tx.id);
    setStep('done');
  });
  const toEntry = useCallback(() => setStep('entry'), []);
  useStepBack(step === 'review' || step === 'low' || step === 'fix', toEntry);

  const issues = problems(d, categories.items, tags.items);
  const currency = d.account?.currency ?? tpl.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const value = amountOf(d);
  const incoming = isIncoming(d);
  const leave = () => (quick ? router.dismissTo('/') : router.back());
  const sub = kind(d);
  const line = [sub, d.account?.name].filter(Boolean).join(' · ');
  const look = { ...d, category: d.labels.category };
  const updateRow = (card?: boolean) => (
    <ToggleRow
      card={card}
      title={t('templates.updateToo')}
      text={card ? t('templates.updateTooHint') : undefined}
      value={update}
      onChange={setUpdate}
    />
  );
  const openPick = (which: Pick) => {
    setStep('entry');
    setPicking(which);
  };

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
    setStep(short(d, shares) ? 'low' : 'review');
  };

  if (step === 'done' || step === 'review') {
    const done = step === 'done';
    const body = (
      <>
        <Receipt
          art={
            done ? (
              <StageArt size={80} glyph={d.kind === 'transfer' ? 'swap' : incoming ? 'in' : 'out'}>
                <TemplateMark d={look} size={80} />
              </StageArt>
            ) : undefined
          }
          mark={done ? undefined : <TemplateMark d={look} size={68} />}
          title={done ? t(`templates.recorded.${d.kind}`) : tpl.name}
          amount={money(value)}
          positive={incoming}
          sub={done ? tpl.name : sub}
        />
        <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
          <DraftLines
            d={d}
            date={
              day === toIsoDate(new Date()) ? t('accounts.today') : formatDate(day, lang, 'medium')
            }
            extra={done ? null : <AfterLines d={d} shares={shares} />}
          />
        </Panel>
        {update ? (
          <SavedNote text={t(done ? 'templates.updated' : 'templates.willUpdate')} />
        ) : null}
        {question}
      </>
    );
    return done ? (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button
              label={t('tx.viewDetails')}
              onPress={() =>
                saved && router.replace({ pathname: '/transactions/[id]', params: { id: saved } })
              }
            />
            <Button
              kind="link"
              label={t(quick ? 'nav.home' : 'templates.backToList')}
              onPress={() => (quick ? router.dismissTo('/') : router.dismissTo('/templates'))}
            />
          </View>
        }
      >
        {body}
      </Screen>
    ) : (
      <Desk
        title={t('templates.reviewTitle')}
        onBack={first === 'review' ? leave : toEntry}
        float
        footer={
          <Button
            label={t(`templates.record.${d.kind}`)}
            loading={busy}
            busyLabel={t('common.recording')}
            onPress={() => record(tpl, d, { day, update })}
          />
        }
        link={{ label: t('templates.editDetails'), onPress: toEntry }}
      >
        {body}
      </Desk>
    );
  }

  if (step === 'fix' || step === 'low') {
    const fix = step === 'fix';
    return (
      <Desk
        title={t(fix ? 'templates.fixTitle' : 'templates.lowTitle')}
        onBack={fix ? leave : toEntry}
        float
        footer={<Button label={t('templates.editTransaction')} onPress={toEntry} />}
      >
        <TemplateTitle d={look} name={tpl.name} sub={line} />
        <AppText style={{ marginBottom: 16 }}>
          {fix
            ? t('templates.fixLead')
            : d.fund
              ? t('templates.lowFundLead', { fund: d.fund.name, account: d.account?.name ?? '' })
              : t('templates.lowLead', { account: d.account?.name ?? '' })}
        </AppText>
        {fix ? (
          <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
            {issues.map((p, i) => (
              <PickRow
                key={`${p.key}-${p.name}`}
                first={!i}
                stays
                leading={<Token icon="warn" tint="gold" size={46} iconSize={22} round />}
                title={p.name}
                sub={t(`templates.problems.${p.key}`)}
                action={
                  <AppText variant="label" style={{ fontSize: 13, color: colors.debit }}>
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
          </Panel>
        ) : (
          <>
            <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
              <Line first label={t('templates.amount')} value={money(value)} />
              <Line label={t('templates.available')} value={money(heldFor(d, shares))} />
              <Line label={t('templates.shortBy')} value={money(short(d, shares))} />
            </Panel>
            <SectionLine title={t('templates.otherSource')} />
            <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
              <PersonOption
                first
                icon="wallet"
                tint="mint"
                label={t('templates.changeAccount')}
                onPress={() => openPick('account')}
              />
              {d.fund ? (
                <PersonOption
                  icon="coin"
                  tint="gold"
                  label={t('templates.changeFund')}
                  onPress={() => openPick('fund')}
                />
              ) : null}
            </Panel>
          </>
        )}
        {updateRow(true)}
      </Desk>
    );
  }

  return (
    <Desk
      title={t(value && d.account ? 'templates.editEntry' : 'templates.completeEntry')}
      onBack={leave}
      footer={
        <View style={{ gap: 14 }}>
          <View style={{ paddingHorizontal: 5 }}>{updateRow()}</View>
          <Button label={t('templates.reviewTitle')} onPress={validate} />
        </View>
      }
    >
      <TemplateHero d={d} name={tpl.name} sub={line} />
      <TemplateFields
        d={d}
        set={(next) => {
          setD(next);
          setError(undefined);
        }}
        focus={focus}
        shares={shares}
        day={day}
        onDay={setDay}
        open={picking}
        error={error}
      />
    </Desk>
  );
}
