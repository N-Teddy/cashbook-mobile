import { type ReactNode, useMemo, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import { radius, useTheme } from '@/theme';
import { SearchField } from './field';
import { ListRow } from './row';
import { AppText } from './text';

/** Bottom tray over a dimmed scrim (design .tray / .sheet). Tap outside or Android back closes it. */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* A modal window is not resized by the keyboard: lift the tray above it ourselves. */}
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          onPress={onClose}
          style={{ position: 'absolute', inset: 0, backgroundColor: colors.scrim }}
        />
        <View
          style={{
            backgroundColor: colors.bg,
            borderTopLeftRadius: radius.tray,
            borderTopRightRadius: radius.tray,
            paddingTop: 12,
            paddingHorizontal: 22,
            paddingBottom: insets.bottom + 28,
            maxHeight: '88%',
          }}
        >
          <View
            style={{
              alignSelf: 'center',
              width: 45,
              height: 5,
              borderRadius: 5,
              backgroundColor: colors.handle,
              marginBottom: 21,
            }}
          />
          {title && (
            <AppText
              variant="heading"
              center
              accessibilityRole="header"
              style={{ marginBottom: 12 }}
            >
              {title}
            </AppText>
          )}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type PickerProps<T> = {
  visible: boolean;
  onClose: () => void;
  title: string;
  items: T[];
  keyOf: (item: T) => string;
  labelOf: (item: T) => string;
  subtitleOf?: (item: T) => string | undefined;
  leadingOf?: (item: T) => ReactNode;
  selected?: string;
  onPick: (item: T) => void;
  /** A first row meaning "none of these" (Ask me each time, Unallocated); checked when nothing is. */
  none?: { label: string; onPick: () => void };
};

/** Searchable list in a bottom sheet. Countries use it with flag, name and currency; categories reuse it. */
export function PickerSheet<T>({
  visible,
  onClose,
  title,
  items,
  keyOf,
  labelOf,
  subtitleOf,
  leadingOf,
  selected,
  onPick,
  none,
}: PickerProps<T>) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return q
      ? items.filter((i) =>
          `${labelOf(i)} ${subtitleOf?.(i) ?? ''}`.toLocaleLowerCase().includes(q),
        )
      : items;
  }, [items, query, labelOf, subtitleOf]);
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('common.search')} />
      <FlatList
        data={shown}
        keyExtractor={keyOf}
        keyboardShouldPersistTaps="handled"
        style={{ marginTop: 4 }}
        ListHeaderComponent={
          none ? (
            <ListRow
              title={none.label}
              trailing={!selected ? <AppText tone="credit">✓</AppText> : <View />}
              onPress={() => {
                none.onPick();
                setQuery('');
                onClose();
              }}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <ListRow
            title={labelOf(item)}
            subtitle={subtitleOf?.(item)}
            leading={leadingOf?.(item)}
            trailing={keyOf(item) === selected ? <AppText tone="credit">✓</AppText> : <View />}
            onPress={() => {
              onPick(item);
              setQuery('');
              onClose();
            }}
          />
        )}
        ListEmptyComponent={
          <AppText center style={{ marginTop: 24, color: colors.muted }}>
            —
          </AppText>
        }
      />
    </BottomSheet>
  );
}
