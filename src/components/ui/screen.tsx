import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CornerArt } from '@/art';
import { useI18n } from '@/i18n';
import { space, useTheme } from '@/theme';
import { Logo } from '../logo';
import { BackButton } from './button';
import { AppText } from './text';
import { Title } from './title';

/** Top bar: back button (or the logo) on the left, optional content on the right. 44px tall, 31px gap below. */
export function TopBar({ back, right }: { back?: boolean | (() => void); right?: ReactNode }) {
  const { t } = useI18n();
  const onBack = typeof back === 'function' ? back : () => router.back();
  return (
    <View
      style={{
        height: space.barHeight,
        marginBottom: space.barGap,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {back ? <BackButton onPress={onBack} label={t('common.back')} /> : <Logo size={18} />}
      {right}
    </View>
  );
}

/**
 * Screen frame from the design: safe areas, 27px side padding, scrolling body, and a footer pinned to the
 * bottom for the main actions. Lifts above the keyboard.
 */
export function Screen({
  children,
  footer,
  scroll = true,
  corner,
}: {
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  /** Illustration in the top right corner, for form screens (design .corner). */
  corner?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const pad = { paddingHorizontal: space.screenX };
  return (
    <KeyboardAvoidingView
      // Android is edge-to-edge (SDK 57), so the window no longer resizes for the keyboard: pad on both.
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + space.screenTop }}
    >
      {corner && <CornerArt />}
      {scroll ? (
        <ScrollView
          overScrollMode="always"
          keyboardShouldPersistTaps="handled"
          // A hair taller than the screen: Android only stretches a page that can scroll at all.
          contentContainerStyle={[pad, { flexGrow: 1, minHeight: '100.2%', paddingBottom: 18 }]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[pad, { flex: 1 }]}>{children}</View>
      )}
      {footer && (
        <View
          style={[
            pad,
            { gap: 14, paddingTop: 12, paddingBottom: insets.bottom + space.screenBottom },
          ]}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

/** h1 + optional lead paragraph, the opening of most design screens. */
export function Heading({
  title,
  lead,
  center,
}: {
  /** May mark its last words for the pen underline, see Title. */
  title: string;
  /** Text, or text with nested <AppText> (e.g. a bold email). */
  lead?: ReactNode;
  center?: boolean;
}) {
  return (
    <View>
      <Title text={title} center={center} />
      {lead ? (
        <AppText center={center} style={{ marginTop: 12 }}>
          {lead}
        </AppText>
      ) : null}
    </View>
  );
}
