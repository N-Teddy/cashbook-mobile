import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { RoundButton } from './ui';

/** Full-screen page over the tabs with a round back button and title (design .desk / .deskTitle). */
export function Desk({
  title,
  onBack,
  right,
  children,
  footer,
}: {
  title: string;
  onBack: () => void;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    // Lifts the footer above the keyboard, like Screen (Android is edge-to-edge: no window resize).
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <RoundButton icon="back" label={t('common.back')} onPress={onBack} />
          <AppText
            variant="title"
            accessibilityRole="header"
            style={{ fontSize: 24, flex: 1 }}
            numberOfLines={1}
          >
            {title}
          </AppText>
          {right}
        </View>
        {children}
      </ScrollView>
      {footer ? (
        <View style={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 18, paddingTop: 10 }}>
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** Group title inside a desk page (design .desk h3). */
export function DeskSection({ title }: { title: string }) {
  return (
    <AppText variant="label" tone="muted" style={{ marginTop: 26, marginBottom: 12, fontSize: 13 }}>
      {title}
    </AppText>
  );
}
