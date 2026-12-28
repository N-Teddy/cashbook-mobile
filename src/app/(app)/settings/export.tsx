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
  EXPORT_PERIODS,
  type ExportPeriod,
  exportRange,
  fileName,
  toCsv,
  toHtml,
} from '@/features/settings';
import { SettingCard, SettingRow } from '@/features/settings/ui';
import { useTotals } from '@/features/transactions';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { sharePdf, shareText } from '@/lib/device';
import { formatMoney, toAmount, toDate, toIsoDate } from '@/lib/format';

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
  const count = useTotals(range).totals?.count;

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
          look.sign * Math.abs(toAmount(tx.amount)),
          ...(notes
            ? [tx.description ? look.title : '', (tx.tags ?? []).map((g) => g.name).join(', ')]
            : []),
        ];
      });
      const name = `CashBook ${profile.name} ${toIsoDate(new Date())}`;
      if (format === 'csv')
        await shareText(fileName(name, 'csv'), toCsv(head, rows, lang), 'text/csv');
      else
        await sharePdf(
          fileName(name, 'pdf'),
          toHtml(profile.name, t(`settings.export.${period}`), head, rows, (n) =>
            formatMoney(n, profile.currency, lang, { signed: true }),
          ),
        );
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
