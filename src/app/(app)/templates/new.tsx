import { router, useLocalSearchParams } from 'expo-router';
import { AppText } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { SectionLine } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { KINDS } from '@/features/templates';
import { Ideas } from '@/features/templates/ideas';
import { useI18n } from '@/i18n';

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
  return (
    <Desk title={t(ideas ? 'templates.ideasTitle' : 'templates.new')} onBack={() => router.back()}>
      {ideas ? (
        <AppText tone="muted" style={{ marginTop: 6, marginBottom: 14 }}>
          {t('templates.ideasLead')}
        </AppText>
      ) : (
        <>
          <SectionLine title={t('templates.typeTitle')} />
          {KINDS.map((k, i) => (
            <PersonOption
              key={k}
              first={i === 0}
              icon={LOOK[k].icon}
              tint={LOOK[k].tint}
              label={t(`templates.kinds.${k}`)}
              desc={t(`templates.kindHints.${k}`)}
              onPress={() => router.push({ pathname: '/templates/form', params: { type: k } })}
            />
          ))}
          <SectionLine
            title={t('templates.suggestions')}
            link={t('funds.seeAll')}
            onLink={() => router.push({ pathname: '/templates/new', params: { ideas: '1' } })}
          />
        </>
      )}
      <Ideas count={ideas ? 6 : 3} />
    </Desk>
  );
}
