import { type ReactNode, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { AppText, Button, Title } from '@/components/ui';
import type { TopicId } from '@/features/help';
import { HelpDot } from '@/features/help/dot';
import { Steps } from '@/features/profiles/ui';
import { type TKey, useI18n } from '@/i18n';
import { useKeyboardHeight } from '@/lib/keyboard';
import { radius, useTheme } from '@/theme';
import { RoundButton } from './ui';

/** Full-screen page over the tabs with a round back button and title (design .desk / .deskTitle). */
export function Desk({
  title,
  help,
  onBack,
  right,
  heading,
  children,
  footer,
  float,
  link,
}: {
  title: string;
  /** Topic behind the "?" beside the title. */
  help?: TopicId;
  onBack: () => void;
  right?: ReactNode;
  /** Drawn in place of the back button and title row. */
  heading?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** The footer is one button lying over the page, which scrolls under it (design .desk > .primary). */
  float?: boolean;
  /** A second, quieter action in a pill under the floating button. */
  link?: { label: string; onPress: () => void };
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = insets.bottom + 18;
  // While typing, the button waits under the page: floating, it would cover the field in use.
  const typing = useKeyboardHeight() > 0;
  const floats = float && !typing;
  // A held button sinks: the shell behind it would show as a frame around it, so it goes while held.
  const [held, setHeld] = useState(false);
  return (
    // Lifts the footer above the keyboard, like Screen (Android is edge-to-edge: no window resize).
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}
    >
      <ScrollView
        overScrollMode="always"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          minHeight: '100.2%', // a hair taller than the screen: Android only stretches a page that can scroll
          paddingHorizontal: 20,
          paddingBottom: floats ? bottom + (link ? 124 : 82) : 24,
        }}
      >
        {heading ?? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 8 }}>
            <RoundButton icon="back" label={t('common.back')} onPress={onBack} />
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ flexShrink: 1 }}>
                <Title
                  text={title}
                  numberOfLines={1}
                  style={{ fontSize: 24, lineHeight: 32, letterSpacing: -1 }}
                />
              </View>
              {help ? <HelpDot topic={help} /> : null}
            </View>
            {right}
          </View>
        )}
        {/* Its own box, or a row that can grow (sideways chips) takes the page's spare height. */}
        <View>{children}</View>
      </ScrollView>
      {footer && floats ? (
        // The page fades out under the button: it shows more lies below, and no field reads through it.
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
          <Svg width="100%" height={bottom + (link ? 150 : 108)}>
            <Defs>
              <LinearGradient id="under" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.bg} stopOpacity={0} />
                <Stop offset="0.4" stopColor={colors.bg} stopOpacity={0.96} />
                <Stop offset="1" stopColor={colors.bg} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#under)" />
          </Svg>
        </View>
      ) : null}
      {footer && floats ? (
        <View
          pointerEvents="box-none"
          style={{ position: 'absolute', left: 20, right: 20, bottom, gap: 6 }}
        >
          <View
            onTouchStart={() => setHeld(true)}
            onTouchEnd={() => setHeld(false)}
            onTouchCancel={() => setHeld(false)}
            style={{
              borderRadius: radius.button,
              backgroundColor: held ? undefined : colors.bg, // a disabled button is see-through
              boxShadow: held ? undefined : '0 8px 18px #0d392e30',
            }}
          >
            {footer}
          </View>
          {link ? (
            <View
              style={{
                alignSelf: 'center',
                paddingHorizontal: 16,
                borderRadius: 20,
                backgroundColor: `${colors.bg}db`,
              }}
            >
              <Button kind="link" {...link} />
            </View>
          ) : null}
        </View>
      ) : footer ? (
        <View style={{ paddingHorizontal: 20, paddingBottom: bottom, paddingTop: 10, gap: 6 }}>
          {footer}
          {link ? <Button kind="link" {...link} /> : null}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** Head of a page that is one step of a few (design flowHead()): back and progress, then the title. */
export function FlowHead({
  title,
  steps,
  n,
  onBack,
}: {
  title: string;
  steps: readonly TKey[];
  n: 1 | 2 | 3 | 4;
  onBack: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={{ paddingTop: 3, marginBottom: 20 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
        }}
      >
        <RoundButton icon="back" label={t('common.back')} onPress={onBack} />
        <Steps n={n} phases={steps} />
      </View>
      <Title text={title} />
    </View>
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
