import { router, useLocalSearchParams } from 'expo-router';
import { Soon } from '@/features/home/soon';
import type { TKey } from '@/i18n/translate';

/** Opened by shortcuts and quick add for modules that are not built yet. */
export default function SoonScreen() {
  const { title } = useLocalSearchParams<{ title: TKey }>();
  return <Soon title={title} onBack={() => router.back()} />;
}
