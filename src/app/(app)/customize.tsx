import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { type ModuleId, SHORTCUTS, setHomePrefs, useHomePrefs } from '@/features/home';
import { Desk } from '@/features/home/desk';
import { ToolGroups, ToolHome } from '@/features/home/tools';
import { showToast } from '@/feedback';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Edit shortcuts (design "customize"): pick exactly five tools for Home, in order. */
export default function Customize() {
  const { t } = useI18n();
  const { hero } = useTheme().colors;
  const { shortcuts } = useHomePrefs();
  const [picked, setPicked] = useState<ModuleId[]>(shortcuts);

  const toggle = (id: ModuleId) =>
    setPicked((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : p.length < SHORTCUTS ? [...p, id] : p,
    );

  return (
    <Desk
      title={t('tools.editTitle')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('tools.save')}
          disabled={picked.length !== SHORTCUTS}
          onPress={() => {
            setHomePrefs({ shortcuts: picked });
            showToast(t('tools.saved'));
            router.back();
          }}
        />
      }
    >
      <View style={{ height: 14 }} />
      <ToolHome
        title={t('tools.pick')}
        chosen={picked}
        right={
          <AppText variant="label" style={{ color: hero.amount, fontSize: 13 }}>
            {t('tools.chosen', { n: picked.length })}
          </AppText>
        }
      />
      <ToolGroups editing chosen={picked} onPress={toggle} />
    </Desk>
  );
}
