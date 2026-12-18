import { router } from 'expo-router';
import { View } from 'react-native';
import type { IconName } from '@/components/icon';
import { BottomSheet } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import type { Tint } from './index';
import { Shortcut } from './ui';

const ENTRIES: { key: TKey; icon: IconName; tint: Tint }[] = [
  { key: 'quickAdd.income', icon: 'incoming', tint: 'mint' },
  { key: 'quickAdd.expense', icon: 'outgoing', tint: 'rose' },
  { key: 'quickAdd.transfer', icon: 'swap', tint: 'sky' },
  { key: 'quickAdd.deposit', icon: 'coin', tint: 'gold' },
  { key: 'quickAdd.lend', icon: 'user', tint: 'lilac' },
  { key: 'quickAdd.borrow', icon: 'people', tint: 'stone' },
];

/** The + in the tab bar (design "quickAdd"): kinds of entry. Forms arrive with the transactions module. */
export function QuickAdd({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t } = useI18n();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('quickAdd.title')}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 20, marginTop: 12 }}>
        {ENTRIES.map((e) => (
          <Shortcut
            key={e.key}
            icon={e.icon}
            tint={e.tint}
            size={52}
            label={t(e.key)}
            onPress={() => {
              onClose();
              router.push({ pathname: '/soon', params: { title: e.key } });
            }}
          />
        ))}
      </View>
    </BottomSheet>
  );
}
