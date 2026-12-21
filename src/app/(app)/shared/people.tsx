import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, EmptyState, SearchField } from '@/components/ui';
import { useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { matchText, membersOf, useSharedFund } from '@/features/shared';
import { useSharedText, WhoRow } from '@/features/shared/ui';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Contributors (design sfContributors) or, with ?mode=refund, who to refund (sfRefundContributors). */
export default function SharedPeople() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: 'refund' }>();
  const { t, lang } = useI18n();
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
        <EmptyState art="lens" title={t('shared.noMatches')} text={t('shared.noMatchesText')} />
      ) : null}
      {shown.length ? (
        <Panel style={{ paddingHorizontal: 16, borderRadius: 22 }}>
          {shown.map((m, i) => {
            const blocked = refund && m.left <= 0;
            return (
              <WhoRow
                key={m.key}
                first={!i}
                who={m}
                sub={[m.temporary ? t('shared.guest') : null, text.contributions(m.count)]
                  .filter(Boolean)
                  .join(' · ')}
                value={money(refund ? m.left : m.paid)}
                under={t(
                  refund
                    ? blocked
                      ? 'shared.fullyRefunded'
                      : 'shared.refundable'
                    : 'shared.contributed',
                )}
                disabled={blocked}
                onPress={() =>
                  refund
                    ? router.replace({
                        pathname: '/shared/entry',
                        params: { id, kind: 'refund', who: m.key },
                      })
                    : router.push({ pathname: '/shared/contributor', params: { id, who: m.key } })
                }
              />
            );
          })}
        </Panel>
      ) : null}
    </Desk>
  );
}
