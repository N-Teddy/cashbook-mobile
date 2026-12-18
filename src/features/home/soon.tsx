import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, EmptyState } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { useTheme } from '@/theme';
import { RoundButton } from './ui';

/** Stand-in for a screen whose module is not built yet: title, and a short note. */
export function Soon({ title, onBack }: { title: TKey; onBack?: () => void }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          paddingHorizontal: 20,
          minHeight: 43,
        }}
      >
        {onBack && <RoundButton icon="back" label={t('common.back')} onPress={onBack} />}
        <AppText variant="title" accessibilityRole="header" style={{ fontSize: 24 }}>
          {t(title)}
        </AppText>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20 }}>
        <EmptyState icon="clock" title={t('soon.title')} text={t('soon.text')} />
      </View>
    </View>
  );
}
