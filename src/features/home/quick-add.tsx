import { router } from 'expo-router';
import { View } from 'react-native';
import type { IconName } from '@/components/icon';
import { BottomSheet } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import type { Tint } from './index';
import { Shortcut } from './ui';

const soon = (title: TKey) => () => router.push({ pathname: '/soon', params: { title } });
const record = (kind: 'income' | 'expense') => () =>
  router.push({ pathname: '/transactions/record', params: { kind } });
// Lending and borrowing start from the person they are with.
const people = () => router.navigate('/people');

const ENTRIES: { key: TKey; icon: IconName; tint: Tint; open: () => void }[] = [
  { key: 'quickAdd.income', icon: 'incoming', tint: 'mint', open: record('income') },
  { key: 'quickAdd.expense', icon: 'outgoing', tint: 'rose', open: record('expense') },
  {
    key: 'quickAdd.transfer',
    icon: 'swap',
    tint: 'sky',
    open: () => router.push('/accounts/transfer'),
  },
  { key: 'quickAdd.deposit', icon: 'coin', tint: 'gold', open: soon('quickAdd.deposit') },
  { key: 'quickAdd.lend', icon: 'user', tint: 'lilac', open: people },
  { key: 'quickAdd.borrow', icon: 'people', tint: 'stone', open: people },
];

/** The + in the tab bar (design "quickAdd"): kinds of entry. Fund deposits arrive with the funds module. */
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
              e.open();
            }}
          />
        ))}
      </View>
    </BottomSheet>
  );
}
