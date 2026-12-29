import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText, Button, DashedLine, fade } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { Panel, SectionLine } from '@/features/home/ui';
import { LabelFields } from '@/features/labels/fields';
import {
  type LedgerFilter,
  NO_FILTER,
  setLedgerFilter,
  useLedgerFilter,
} from '@/features/transactions';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Narrow the history by category and tags, or find entries missing them (design txFilters). `list`: whose filter. */
export default function FilterTransactions() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { list } = useLocalSearchParams<{ list?: string }>();
  const [draft, setDraft] = useState<LedgerFilter>(useLedgerFilter(list));
  const apply = (filter: LedgerFilter) => {
    setLedgerFilter(filter, list);
    router.back();
  };
  const toggle = (key: 'noCategory' | 'noTags', label: string, first?: boolean) => (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: draft[key] }}
      // "Without a category" and a chosen category cannot both hold: turning one on clears the other.
      onPress={() =>
        setDraft({
          ...draft,
          [key]: !draft[key],
          ...(draft[key] ? {} : key === 'noCategory' ? { category: null } : { tags: [] }),
        })
      }
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 53,
        ...fade(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <AppText variant="bodyStrong" style={{ flex: 1, fontSize: 14 }}>
        {label}
      </AppText>
      {draft[key] ? (
        <Icon name="check" color={colors.credit} size={18} />
      ) : (
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 7,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        />
      )}
    </Pressable>
  );

  return (
    <Desk
      title={t('labels.filter.title')}
      onBack={() => router.back()}
      float
      footer={<Button label={t('labels.filter.show')} onPress={() => apply(draft)} />}
      link={{ label: t('labels.filter.reset'), onPress: () => apply(NO_FILTER) }}
    >
      <AppText style={{ marginTop: 6 }}>{t('labels.filter.lead')}</AppText>
      <LabelFields
        filtering
        value={draft}
        onChange={(v) =>
          setDraft({
            ...draft,
            ...v,
            noCategory: v.category ? false : draft.noCategory,
            noTags: v.tags.length ? false : draft.noTags,
          })
        }
      />
      {draft.tags.length > 1 ? (
        <AppText variant="small" style={{ marginTop: 10 }}>
          {t('labels.filter.allTags')}
        </AppText>
      ) : null}
      <SectionLine title={t('labels.filter.missing')} />
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        {toggle('noCategory', t('labels.filter.uncategorizedLong'), true)}
        {toggle('noTags', t('labels.filter.untaggedLong'))}
      </Panel>
    </Desk>
  );
}
