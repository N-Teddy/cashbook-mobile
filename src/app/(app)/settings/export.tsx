import { router } from 'expo-router';
import { useState } from 'react';
import { api, type PageMeta, type Transaction } from '@/api';
import { AppText, Button, Notice } from '@/components/ui';
import { entryType } from '@/features/accounts';
import { Chips, ChoiceBox } from '@/features/accounts/ui';
import { txLook } from '@/features/home';
import { Desk, DeskSection } from '@/features/home/desk';
import { useProfiles } from '@/features/profiles';
import {
  type Cell,
  daysLabel,
  EXPORT_PERIODS,
  type ExportPeriod,
  exportRange,
  fileName,
  isCounted,
  toCsv,
  toHtml,
} from '@/features/settings';
import { SettingCard, SettingRow } from '@/features/settings/ui';
import { useTotals } from '@/features/transactions';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { PDF_ZOOM, sharePdf, shareText } from '@/lib/device';
import { formatDate, formatMoney, toAmount, toDate, toIsoDate } from '@/lib/format';

const FORMATS = ['csv', 'pdf'] as const;

/** Export entries (design stExport): a period, a format, then the phone's share sheet on the file. */
export default function ExportEntries() {
  const { t, lang } = useI18n();
  const { active: profile } = useProfiles();
  const [period, setPeriod] = useState<ExportPeriod>('month');
  const [format, setFormat] = useState<(typeof FORMATS)[number]>('csv');
  const [notes, setNotes] = useState(true);
  const [busy, setBusy] = useState(false);
  const range = exportRange(period);
  const { totals } = useTotals(range);
  const count = totals?.count;

  const run = async () => {
    if (!profile) return;
    setBusy(true);
    try {
      const all: Transaction[] = [];
      for (let page = 1; ; page++) {
        const r = await api.get('/transactions', { query: { ...range, page, limit: 100 } });
        all.push(...r.data);
        if (page >= ((r.meta as PageMeta | undefined)?.totalPages ?? 1)) break;
      }
      const name = `CashBook ${profile.name} ${toIsoDate(new Date())}`;
      const amount = (tx: Transaction) => txLook(tx, t).sign * Math.abs(toAmount(tx.amount));
      const tags = (tx: Transaction) => (tx.tags ?? []).map((g) => g.name);
      if (format === 'csv') {
        const head = [
          t('settings.export.date'),
          t('settings.export.type'),
          t('settings.export.category'),
          t('settings.export.account'),
          t('settings.export.amount', { currency: profile.currency }),
          ...(notes ? [t('settings.export.note'), t('settings.export.tags')] : []),
        ];
        const rows = all.map((tx): Cell[] => {
          const look = txLook(tx, t);
          return [
            toIsoDate(toDate(tx.date)),
            entryType(tx, t) || look.title,
            tx.category?.name ?? '',
            tx.account?.name ?? '',
            amount(tx),
            ...(notes ? [tx.description ? look.title : '', tags(tx).join(', ')] : []),
          ];
        });
        await shareText(fileName(name, 'csv'), toCsv(head, rows, lang), 'text/csv');
        return;
      }
      const currency = profile.currency;
      // The page says the currency once, so its amounts drop it.
      const bare = (n: number, signed = true) =>
        formatMoney(n, currency, lang, { signed }).slice(0, -currency.length - 1);
      const days = all.map((tx) => toIsoDate(toDate(tx.date))).sort();
      const today = toIsoDate(new Date());
      const last = days.at(-1) ?? today;
      const when = daysLabel(
        toDate(range.startDate ?? days[0] ?? today),
        toDate(range.endDate ?? (last > today ? last : today)),
        lang,
        t,
      );
      const income = toAmount(totals?.income);
      const expense = toAmount(totals?.expense);
      const html = toHtml(
        {
          made: t('settings.export.made', { date: formatDate(new Date(), lang, 'long') }),
          title: profile.name,
          when,
          lead:
            all.length === 1
              ? t('settings.export.pdfOne', { currency })
              : t('settings.export.pdfMany', { count: all.length, currency }),
          totals: [
            [t('tx.moneyIn'), bare(income, false)],
            [t('tx.moneyOut'), bare(expense, false)],
            [t('places.net'), bare(income - expense)],
          ],
          head: [
            t('settings.export.date'),
            t(`settings.export.${notes ? 'details' : 'category'}`),
            t('settings.export.account'),
            t('settings.export.amount', { currency }),
          ],
          rows: all.map((tx) => {
            const look = txLook(tx, t);
            // An entry that undoes another keeps its own title ("Reversed entry"), not its type.
            const undoes = Boolean(tx.reversesTransactionId);
            const kind = undoes ? '' : entryType(tx, t);
            const title = notes || undoes ? look.title : tx.category?.name || kind || look.title;
            // Under the title, unless the title says it: why a grey entry is not counted or else
            // its category, then its tags.
            const why = tx.isReversed
              ? t('accounts.reversed')
              : (isCounted(tx) ? '' : kind) || tx.category?.name;
            return {
              date: formatDate(tx.date, lang),
              title,
              under: [why, ...(notes ? tags(tx).map((g) => `#${g}`) : [])]
                .filter((x) => x && !title.startsWith(x))
                .join(', '),
              account: tx.account?.name ?? '',
              amount: bare(amount(tx)),
              tone: !isCounted(tx) ? 'off' : amount(tx) > 0 ? 'in' : 'out',
            };
          }),
          note: t('settings.export.counted'),
          foot: `${profile.name}, ${when}`,
          page: t('settings.export.page'),
          of: t('settings.export.pageOf'),
        },
        PDF_ZOOM,
      );
      await sharePdf(fileName(name, 'pdf'), html);
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Desk
      title={t('settings.export.title')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          icon="download"
          label={
            count === undefined
              ? t('settings.export.title')
              : count === 1
                ? t('settings.export.one')
                : t('settings.export.many', { count })
          }
          disabled={!count || !profile}
          loading={busy}
          onPress={run}
        />
      }
    >
      <AppText style={{ marginHorizontal: 2 }}>
        {t('settings.export.lead', { name: profile?.name ?? '' })}
      </AppText>
      <DeskSection title={t('settings.export.period')} />
      <Chips
        items={EXPORT_PERIODS}
        value={period}
        label={(k) => t(`settings.export.${k}`)}
        onChange={setPeriod}
      />
      <DeskSection title={t('settings.export.format')} />
      <ChoiceBox
        items={FORMATS}
        value={format}
        label={(k) => t(`settings.export.${k}`)}
        desc={(k) => t(`settings.export.${k}Text`)}
        onChange={setFormat}
      />
      <SettingCard top={14}>
        <SettingRow
          icon="tag"
          tint="lilac"
          title={t('settings.export.notes')}
          toggle={notes}
          onPress={() => setNotes(!notes)}
        />
      </SettingCard>
      {count === 0 ? <Notice icon="info" text={t('settings.export.none')} /> : null}
    </Desk>
  );
}
