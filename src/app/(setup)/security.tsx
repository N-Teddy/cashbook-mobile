import { router } from 'expo-router';
import { useState } from 'react';
import { SpotArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, Heading, ListRow, Screen, Tile, TopBar } from '@/components/ui';
import { createProfileFromDraft, goToStep3, useDraft } from '@/features/profiles';
import { Steps } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Setup step 2 (design "security"): no lock, a PIN, or fingerprint with a backup PIN. */
export default function Security() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { name } = useDraft();
  const { submit, busy } = useSubmit();
  const [chosen, setChosen] = useState<string>();

  const noLock = async () => {
    setChosen('none');
    const r = await submit(() => createProfileFromDraft());
    if (r.ok) goToStep3();
  };

  const next = <Icon name="next" color={colors.muted} size={19} />;
  return (
    <Screen>
      <TopBar back right={<Steps n={2} part={0.2} />} />
      <SpotArt name="lock" />
      <Heading
        title={t('setup.protectTitle', { name: name.trim() })}
        lead={t('setup.protectLead')}
      />
      <ListRow
        title={t('setup.noLock')}
        subtitle={t('setup.noLockText')}
        leading={<Tile icon="open" shade="tilePlain" />}
        trailing={next}
        disabled={busy && chosen === 'none'}
        onPress={noLock}
      />
      <ListRow
        title={t('setup.pin')}
        subtitle={t('setup.pinText')}
        leading={<Tile icon="lock" shade="tileWarm" />}
        trailing={next}
        disabled={busy}
        onPress={() => router.push({ pathname: '/pin', params: { mode: 'pin' } })}
      />
      <ListRow
        title={t('setup.bioPin')}
        subtitle={t('setup.bioPinText')}
        leading={<Tile icon="finger" />}
        trailing={next}
        disabled={busy}
        onPress={() => router.push({ pathname: '/pin', params: { mode: 'bio' } })}
      />
      <AppText variant="small" style={{ marginTop: 21 }}>
        {t('setup.lockLater')}
      </AppText>
    </Screen>
  );
}
