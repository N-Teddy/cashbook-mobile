import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Title } from '@/components/ui';
import { useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';
import { RoundButton } from './ui';

/** Full-screen page over the tabs with a round back button and title (design .desk / .deskTitle). */
export function Desk({
  title,
  onBack,
  right,
  children,
  footer,
  float,
}: {
  title: string;
  onBack: () => void;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** The footer is one button lying over the page, which scrolls under it (design .desk > .primary). */
  float?: boolean;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + 18;
  return (
    // Lifts the footer above the keyboard, like Screen (Android is edge-to-edge: no window resize).
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: float ? bottom + 82 : 24 }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <RoundButton icon="back" label={t('common.back')} onPress={onBack} />
          <View style={{ flex: 1 }}>
            <Title
              text={title}
              numberOfLines={1}
              style={{ fontSize: 24, lineHeight: 32, letterSpacing: -1 }}
            />
          </View>
          {right}
        </View>
        {children}
      </ScrollView>
      {footer && float ? (
        <View
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom,
            borderRadius: radius.button,
            backgroundColor: colors.bg, // a disabled button is see-through
            boxShadow: '0 8px 18px #0d392e30',
          }}
        >
          {footer}
        </View>
      ) : footer ? (
        <View style={{ paddingHorizontal: 20, paddingBottom: bottom, paddingTop: 10 }}>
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
