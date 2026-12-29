import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText, PickerSheet, sink } from '@/components/ui';
import { RoundButton } from '@/features/home/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';
import { ALL_TIME, type Month, monthOf, shiftMonth } from './index';

/** "December 2026", or "All time". */
export function useMonthName() {
  const { t, lang } = useI18n();
  // `name` is the month alone; `inline` the same inside a sentence, where French writes it small.
  return (m: Month, form: 'full' | 'name' | 'inline' = 'full') => {
    if (m === ALL_TIME) return t('labels.allTime');
    const text = formatDate(`${m}-01`, lang, form === 'full' ? 'month' : 'monthName');
    return form === 'inline' ? text : text.charAt(0).toLocaleUpperCase(lang) + text.slice(1);
  };
}

/** One month at a time, or one of the last five from a sheet (design .lgPeriod, lgPeriod). */
export function MonthStepper({
  value,
  onChange,
  open: opened = false,
  onOpen,
}: {
  value: Month;
  onChange: (m: Month) => void;
  /** Its sheet, when another button of the page opens it too. */
  open?: boolean;
  onOpen?: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const nameOf = useMonthName();
  const [own, setOwn] = useState(false);
  const open = onOpen ? opened : own;
  const setOpen = onOpen ?? setOwn;
  const now = monthOf();
  const step = (by: 1 | -1) => (
    <RoundButton
      small
      icon={by === 1 ? 'next' : 'back'}
      label={t(by === 1 ? 'tx.laterPeriod' : 'tx.earlierPeriod')}
      disabled={value === ALL_TIME || (by === 1 && value >= now)}
      onPress={() => {
        feel('tap');
        onChange(shiftMonth(value, by));
      }}
    />
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 13,
      }}
    >
      {step(-1)}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('tx.choosePeriod')}: ${nameOf(value)}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          minHeight: 44,
          paddingHorizontal: 12,
          ...sink(pressed),
        })}
      >
        <AppText variant="bodyStrong" style={{ fontSize: 16, fontWeight: '800' }}>
          {nameOf(value)}
        </AppText>
        <Icon name="down" color={colors.ink} size={15} />
      </Pressable>
      {step(1)}
      <PickerSheet<Month>
        visible={open}
        onClose={() => setOpen(false)}
        title={t('tx.choosePeriod')}
        items={[...Array.from({ length: 5 }, (_, i) => shiftMonth(now, -i)), ALL_TIME]}
        keyOf={(m) => m}
        labelOf={nameOf}
        selected={value}
        onPick={onChange}
      />
    </View>
  );
}
