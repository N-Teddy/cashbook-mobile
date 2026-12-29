import { BottomSheetFlatList, BottomSheetModal, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { type ReactNode, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { BackHandler, Keyboard, Pressable, useWindowDimensions, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';
import { Icon } from '../icon';
import { DashedLine } from './dashed';
import { SearchField } from './field';
import { rowTint } from './press';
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
/** Up to this many are read at a glance: no search field. */
const FEW = 6;

type PickerProps<T> = {
  visible: boolean;
  onClose: () => void;
  title: string;
  items: T[];
  keyOf: (item: T) => string;
  labelOf: (item: T) => string;
  subtitleOf?: (item: T) => string | undefined;
  leadingOf?: (item: T) => ReactNode;
  /** An amount or a word on the right. */
  amountOf?: (item: T) => string | undefined;
  /** Why an item cannot be chosen now, if so (design lockedRow()). */
  lockedOf?: (item: T) => string | null | undefined;
  selected?: string;
  onPick: (item: T) => void;
  /** A first row meaning "none of these" (Ask me each time, Unallocated); checked when nothing is. */
  none?: { label: string; onPick: () => void };
};

/** One choice of a picker: mark, name and line, then its value and a check, a lock or a chevron. */
export function PickRow({
  title,
  sub,
  leading,
  value,
  on,
  locked,
  first,
  stays,
  action,
  onPress,
}: {
  title: string;
  sub?: string;
  leading?: ReactNode;
  value?: string;
  on?: boolean;
  locked?: boolean;
  first?: boolean;
  /** Choosing leaves the list open: only the chosen row has an icon. */
  stays?: boolean;
  /** Words on the right saying what a tap does (Remove). */
  action?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on, disabled: locked }}
      disabled={locked}
      onPress={() => {
        feel('tap');
        onPress();
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: leading || sub ? 66 : 52,
        paddingVertical: 10,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      {leading ? <View style={{ opacity: locked ? 0.55 : 1 }}>{leading}</View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText
          variant="bodyStrong"
          tone={locked ? 'muted' : 'ink'}
          numberOfLines={1}
          style={{ fontSize: 14.5 }}
        >
          {title}
        </AppText>
        {sub ? (
          <AppText variant="small" style={{ fontSize: 12, marginTop: 2 }}>
            {sub}
          </AppText>
        ) : null}
      </View>
      {value ? (
        <AppText
          variant="label"
          tone={locked ? 'muted' : 'ink'}
          style={{ fontSize: 13, fontVariant: ['tabular-nums'] }}
        >
          {value}
        </AppText>
      ) : null}
      {action}
      {locked || on || (leading && !stays) ? (
        <Icon
          name={locked ? 'lock' : on ? 'check' : 'next'}
          color={on && !locked ? colors.credit : colors.muted}
          size={17}
        />
      ) : null}
    </Pressable>
  );
}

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
  amountOf,
  lockedOf,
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
  const row = (item: T, i: number) => (
    <PickRow
      key={keyOf(item)}
      first={!i && !none}
      title={labelOf(item)}
      sub={lockedOf?.(item) ?? subtitleOf?.(item)}
      leading={leadingOf?.(item)}
      value={amountOf?.(item)}
      locked={!!lockedOf?.(item)}
      on={keyOf(item) === selected}
      onPress={() => {
        onPick(item);
        close();
      }}
    />
  );
  const first = none ? (
    <PickRow
      first
      title={none.label}
      on={!selected}
      onPress={() => {
        none.onPick();
        close();
      }}
    />
  ) : null;
  const empty = (
    <AppText center style={{ marginVertical: 20, color: colors.muted }}>
      —
    </AppText>
  );
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} fill={long}>
      {items.length > FEW ? (
        <View style={{ marginBottom: 12 }}>
          <SearchField value={query} onChangeText={setQuery} placeholder={t('common.search')} />
        </View>
      ) : null}
      {long ? (
        <BottomSheetFlatList
          data={shown}
          keyExtractor={keyOf}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          ListHeaderComponent={first}
          renderItem={({ item, index }: { item: T; index: number }) => row(item, index)}
          ListEmptyComponent={empty}
        />
      ) : (
        <View
          style={{
            paddingHorizontal: 15,
            borderRadius: 22,
            borderWidth: 1,
            borderColor: colors.line,
            backgroundColor: colors.paper,
            overflow: 'hidden', // a held row's tint stops at the card's border and corners
          }}
        >
          {first}
          {shown.length ? shown.map(row) : empty}
        </View>
      )}
    </BottomSheet>
  );
}
