import { router, useLocalSearchParams } from 'expo-router';
import { AppText } from '@/components/ui';
import { FORM_STEPS } from '@/features/collections';
import { CoverGrid } from '@/features/collections/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { useI18n } from '@/i18n';

/** Choose a starting point for a new collection (design coPresets). Passes ?inline / ?focus on. */
export default function CollectionPresets() {
  const params = useLocalSearchParams<{ inline?: string; focus?: string }>();
  const { t } = useI18n();
  return (
    <Desk
      title={t('collections.new')}
      onBack={() => router.back()}
      heading={
        <FlowHead
          title={t('collections.newHead')}
          steps={FORM_STEPS.slice(0, 2)}
          n={1}
          onBack={() => router.back()}
        />
      }
    >
      <AppText style={{ marginTop: -8, marginBottom: 14 }}>{t('collections.presetsLead')}</AppText>
      <CoverGrid
        height={114}
        onPick={(cover) =>
          router.push({ pathname: '/collections/form', params: { ...params, cover } })
        }
      />
    </Desk>
  );
}
