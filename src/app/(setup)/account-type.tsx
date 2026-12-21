import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Heading, Screen, TopBar } from '@/components/ui';
import { AccountKinds, Steps } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';

/** Setup step 3 (design "type"), or one more account from the last screen (`more`, design "add"). */
export default function AccountType() {
  const { t } = useI18n();
  const { more } = useLocalSearchParams<{ more?: string }>();
  return (
    <Screen>
      <TopBar back right={more ? undefined : <Steps n={3} part={0.35} />} />
      <Heading
        title={t(more ? 'setup.moreTitle' : 'setup.typeTitle')}
        lead={t(more ? 'setup.moreLead' : 'setup.typeLead')}
      />
      <View style={{ marginTop: 26 }}>
        <AccountKinds
          onPick={(type) => router.push({ pathname: '/account', params: { type, more } })}
        />
      </View>
    </Screen>
  );
}
