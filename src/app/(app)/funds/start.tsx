import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import type { Fund } from '@/api';
import { AppText, PickerSheet } from '@/components/ui';
import { balanceOf, useFund, useFunds } from '@/features/funds';
import { FundMark } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { Panel } from '@/features/home/ui';
import { PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';

/** Starting money of a fund that was just created (design fStart). */
export default function FundStart() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { profile } = useActiveProfile();
  const { fund } = useFund(id);
  const { funds } = useFunds();
  const [picking, setPicking] = useState(false);
  const others = funds?.filter((f) => f.id !== id && balanceOf(f) > 0) ?? [];
  const open = () => router.replace({ pathname: '/funds/[id]', params: { id } });
  return (
    <Desk title={t('funds.startTitle')} onBack={open}>
      <AppText style={{ marginBottom: 14 }}>
        {t('funds.startLead', { name: fund?.name ?? '' })}
      </AppText>
      <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
        <PersonOption
          first
          icon="coin"
          tint="gold"
          label={t('funds.allocateExisting')}
          desc={t('funds.allocateExistingOne')}
          onPress={() =>
            router.replace({ pathname: '/funds/move', params: { id, kind: 'allocate' } })
          }
        />
        {others.length ? (
          <PersonOption
            icon="swap"
            tint="sky"
            label={t('funds.moveFromOther')}
            desc={t('funds.moveFromOtherSame')}
            onPress={() => setPicking(true)}
          />
        ) : null}
        <PersonOption
          icon="plus"
          tint="mint"
          label={t('funds.startZero')}
          desc={t('funds.startZeroDesc')}
          onPress={open}
        />
      </Panel>
      <PickerSheet<Fund>
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('funds.fromFund')}
        items={others}
        keyOf={(f) => f.id}
        labelOf={(f) => f.name}
        subtitleOf={(f) => formatMoney(balanceOf(f), profile?.currency ?? '', lang)}
        leadingOf={(f) => <FundMark fund={f} size={36} />}
        onPick={(f) =>
          router.replace({
            pathname: '/funds/move',
            params: { id: f.id, kind: 'transfer', to: id, home: id },
          })
        }
      />
    </Desk>
  );
}
