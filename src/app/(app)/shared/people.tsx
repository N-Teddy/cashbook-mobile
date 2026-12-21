import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppText, EmptyState, rowTint, SearchField } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { matchText, membersOf, useSharedFund } from '@/features/shared';
import { useSharedText, WhoAvatar } from '@/features/shared/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** Contributors (design sfContributors) or, with ?mode=refund, who to refund (sfRefundContributors). */
export default function SharedPeople() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: 'refund' }>();
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { hidden } = useHomePrefs();
  const { profile } = useActiveProfile();
  const { fund } = useSharedFund(id);
  const text = useSharedText();
  const [query, setQuery] = useState('');
  const refund = mode === 'refund';
  const shown = fund ? membersOf(fund).filter((m) => matchText([m.name], query)) : [];
  const money = (v: number) => formatMoney(v, profile?.currency ?? '', lang, { hidden });

  return (
    <Desk
      title={t(refund ? 'shared.refundTitle' : 'shared.contributors')}
      onBack={() => router.back()}
    >
      {refund ? <AppText style={{ marginTop: 4 }}>{t('shared.refundLead')}</AppText> : null}
      <View style={{ marginTop: 12, marginBottom: 12 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('shared.searchContributors')}
        />
      </View>
      {fund && !shown.length ? (
        <EmptyState icon="search" title={t('shared.noMatches')} text={t('shared.noMatchesText')} />
      ) : null}
      {shown.length ? (
        <Panel style={{ paddingHorizontal: 15 }}>
          {shown.map((m, i) => {
            const blocked = refund && m.left <= 0;
            return (
              <Pressable
                key={m.key}
                accessibilityRole="button"
                accessibilityState={{ disabled: blocked }}
                disabled={blocked}
                onPress={() =>
                  refund
                    ? router.replace({
                        pathname: '/shared/entry',
                        params: { id, kind: 'refund', who: m.key },
                      })
                    : router.push({ pathname: '/shared/contributor', params: { id, who: m.key } })
                }
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 11,
                  minHeight: 68,
                  paddingVertical: 10,
                  borderTopWidth: i ? 1 : 0,
                  borderColor: colors.line,
                  opacity: blocked ? 0.5 : 1,
                  ...rowTint(pressed),
                })}
              >
                <WhoAvatar who={m} />
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14 }}>
                    {m.name}
                  </AppText>
                  <AppText variant="small" style={{ fontSize: 12 }}>
                    {[m.temporary ? t('shared.guest') : null, text.contributions(m.count)]
                      .filter(Boolean)
                      .join(' · ')}
                  </AppText>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <AppText variant="label" style={{ fontSize: 14 }}>
                    {money(refund ? m.left : m.paid)}
                  </AppText>
                  <AppText variant="small" style={{ fontSize: 11 }}>
                    {t(
                      refund
                        ? blocked
                          ? 'shared.fullyRefunded'
                          : 'shared.refundable'
                        : 'shared.contributed',
                    )}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </Panel>
      ) : null}
    </Desk>
  );
}
