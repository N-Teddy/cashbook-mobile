import { BottomSheetFlatList, BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { type ReactNode, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { BackHandler, Keyboard, useWindowDimensions, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { SearchField } from './field';
import { ListRow } from './row';
import {
  Grip,
  SHEET_SPRING,
  SheetBackdrop,
  SheetBackground,
  Stretch,
  trackSheet,
  useElasticDrag,
} from './sheet-motion';
import { AppText } from './text';

/** The scrolling part of a `fill` sheet. */
export const SheetScroll = BottomSheetScrollView;

const CLOSE = { duration: 240, easing: Easing.out(Easing.cubic) };
const TALL = ['78%'];

/**
 * Bottom sheet (Gorhom) over the dimmed page. It is as tall as its content, scrolling past 88% of the
 * screen. Pull it down, tap outside or press Android back to close it; pulled up, it stretches.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  fill,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title?: string;
  /** One tall height, for long lists: `children` lay themselves out and bring a `SheetScroll`. */
  fill?: boolean;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const sheet = useRef<BottomSheetModal>(null);
  const open = useRef(false);
  const close = useEffectEvent(onClose);

  // Screens often clear what a sheet shows as they close it: keep the last content until it is gone.
  const [kept, setKept] = useState({ title, children });
  if (visible && (kept.title !== title || kept.children !== children)) setKept({ title, children });
  const shown = visible ? { title, children } : kept;

  useEffect(() => {
    if (!visible) return;
    open.current = true;
    Keyboard.dismiss(); // one left open by the screen would cover the sheet
    sheet.current?.present();
    const untrack = trackSheet();
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => {
      back.remove();
      untrack();
      // Already gone when the user pulled it down.
      if (open.current) sheet.current?.dismiss(CLOSE);
      open.current = false;
    };
  }, [visible]);

  const heading = shown.title ? (
    <AppText variant="heading" center accessibilityRole="header" style={{ marginBottom: 12 }}>
      {shown.title}
    </AppText>
  ) : null;
  const pad = { paddingHorizontal: 22, paddingBottom: insets.bottom + 28 };
  return (
    <BottomSheetModal
      ref={sheet}
      stackBehavior="push"
      enableDynamicSizing={!fill}
      snapPoints={fill ? TALL : undefined}
      maxDynamicContentSize={height * 0.88}
      topInset={insets.top + 10}
      animationConfigs={SHEET_SPRING}
      gestureEventsHandlersHook={useElasticDrag}
      keyboardBlurBehavior="restore"
      handleComponent={Grip}
      backgroundComponent={SheetBackground}
      backdropComponent={SheetBackdrop}
      accessible={false}
      onDismiss={() => {
        if (!open.current) return;
        open.current = false;
        onClose();
      }}
    >
      <Stretch>
        {fill ? (
          <View style={[{ flex: 1 }, pad]}>
            {heading}
            {shown.children}
          </View>
        ) : (
          <BottomSheetScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={pad}
          >
            {heading}
            {shown.children}
          </BottomSheetScrollView>
        )}
      </Stretch>
    </BottomSheetModal>
  );
}

/** Lists longer than this get a tall sheet, and only draw the rows on screen. */
const LONG = 12;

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
  const long = items.length > LONG;
  const close = () => {
    setQuery('');
    onClose();
  };
  const row = (item: T) => (
    <ListRow
      key={keyOf(item)}
      title={labelOf(item)}
      subtitle={subtitleOf?.(item)}
      leading={leadingOf?.(item)}
      trailing={keyOf(item) === selected ? <AppText tone="credit">✓</AppText> : <View />}
      onPress={() => {
        onPick(item);
        close();
      }}
    />
  );
  const first = none ? (
    <ListRow
      title={none.label}
      trailing={!selected ? <AppText tone="credit">✓</AppText> : <View />}
      onPress={() => {
        none.onPick();
        close();
      }}
    />
  ) : null;
  const empty = (
    <AppText center style={{ marginTop: 24, color: colors.muted }}>
      —
    </AppText>
  );
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} fill={long}>
      <SearchField value={query} onChangeText={setQuery} placeholder={t('common.search')} />
      {long ? (
        <BottomSheetFlatList
          data={shown}
          keyExtractor={keyOf}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1, marginTop: 4 }}
          ListHeaderComponent={first}
          renderItem={({ item }: { item: T }) => row(item)}
          ListEmptyComponent={empty}
        />
      ) : (
        <View style={{ marginTop: 4 }}>
          {first}
          {shown.length ? shown.map(row) : empty}
        </View>
      )}
    </BottomSheet>
  );
}
