import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AppText, sink } from '@/components/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { SectionLine, Token } from '@/features/home/ui';
import { Ring } from '@/features/profiles/ui';
import { FORM_STEPS, KINDS } from '@/features/templates';
import { Ideas } from '@/features/templates/ideas';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

const LOOK = {
  expense: { icon: 'outgoing', tint: 'gold' },
  income: { icon: 'incoming', tint: 'mint' },
  gift: { icon: 'gift', tint: 'rose' },
  transfer: { icon: 'swap', tint: 'sky' },
} as const;

/** Choose a transaction type (design tpNew), or every suggestion with ?ideas=1 (tpIdeas). */
export default function NewTemplate() {
  const ideas = useLocalSearchParams<{ ideas?: string }>().ideas === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Desk
      title={t('templates.new')}
      onBack={() => router.back()}
      heading={
        <FlowHead
          title={t(ideas ? 'templates.ideasHead' : 'templates.newHead')}
          steps={FORM_STEPS}
          n={1}
          onBack={() => router.back()}
        />
      }
    >
      <AppText style={{ marginTop: -8, marginBottom: 18 }}>
        {t(ideas ? 'templates.ideasLead' : 'templates.typeLead')}
      </AppText>
      {ideas ? null : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
            {KINDS.map((k) => (
              <Pressable
                key={k}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/templates/form', params: { type: k } })}
                style={({ pressed }) => ({
                  flexBasis: '47%',
                  flexGrow: 1,
                  alignItems: 'center',
                  gap: 6,
                  paddingTop: 23,
                  paddingBottom: 12,
                  paddingHorizontal: 9,
                  borderRadius: 22,
                  backgroundColor: pressed ? colors.pressedBg : colors.paper,
                  boxShadow: '0 2px 10px #27473206, 0 0 0 1px #183c350b',
                  ...sink(pressed),
                })}
              >
                <View style={{ marginBottom: 10 }}>
                  <Ring color={`${colors.tints[LOOK[k].tint].fg}57`} gap={4}>
                    <Token {...LOOK[k]} size={58} iconSize={27} round />
                  </Ring>
                </View>
                <AppText variant="bodyStrong" center style={{ fontSize: 15 }}>
                  {t(`templates.kinds.${k}`)}
                </AppText>
                <AppText variant="small" center style={{ minHeight: 40 }}>
                  {t(`templates.kindHints.${k}`)}
                </AppText>
              </Pressable>
            ))}
          </View>
          <SectionLine
            title={t('templates.suggestions')}
            link={t('templates.viewAll')}
            onLink={() => router.push({ pathname: '/templates/new', params: { ideas: '1' } })}
          />
        </>
      )}
      <Ideas count={ideas ? 6 : 3} />
    </Desk>
  );
}
