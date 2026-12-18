import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button } from '@/components/ui';
import { MODULES, type ModuleId, setHomePrefs, TOOL_GROUPS, useHomePrefs } from '@/features/home';
import { Desk, DeskSection } from '@/features/home/desk';
import { Shortcut } from '@/features/home/ui';
import { showToast } from '@/feedback';
import { useI18n } from '@/i18n';

const COUNT = 5;

/** Edit shortcuts (design "customize"): pick exactly five tools for Home. */
export default function Customize() {
  const { t } = useI18n();
  const { shortcuts } = useHomePrefs();
  const [picked, setPicked] = useState<ModuleId[]>(shortcuts);

  const toggle = (id: ModuleId) =>
    setPicked((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : p.length < COUNT ? [...p, id] : p,
    );

  return (
    <Desk
      title={t('tools.editTitle')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t('tools.save', { n: picked.length })}
          disabled={picked.length !== COUNT}
          onPress={() => {
            setHomePrefs({ shortcuts: picked });
            showToast(t('tools.saved'));
            router.back();
          }}
        />
      }
    >
      <AppText style={{ marginTop: 6 }}>{t('tools.editLead')}</AppText>
      {TOOL_GROUPS.map((g) => (
        <View key={g.title}>
          <DeskSection title={t(g.title)} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 24 }}>
            {g.ids.map((id) => (
              <Shortcut
                key={id}
                icon={MODULES[id].icon}
                tint={MODULES[id].tint}
                size={50}
                label={t(`modules.${id}`)}
                selected={picked.includes(id)}
                onPress={() => toggle(id)}
              />
            ))}
          </View>
        </View>
      ))}
    </Desk>
  );
}
