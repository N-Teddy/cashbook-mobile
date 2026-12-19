import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { useI18n } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';
import { useTheme } from '@/theme';
import { AppText } from './text';

/** Days of a month grid, Monday first, with null padding before the 1st. */
export function monthDays(year: number, month: number): (string | null)[] {
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [
    ...Array<null>(first).fill(null),
    ...Array.from({ length: count }, (_, i) => toIsoDate(new Date(year, month, i + 1))),
  ];
}

/** A month to pick one day in ("YYYY-MM-DD"); days before `min` are off. */
export function Calendar({
  value,
  min,
  onPick,
}: {
  value: string | null;
  min?: string;
  onPick: (day: string) => void;
}) {
  const { lang } = useI18n();
  const { colors } = useTheme();
  const start = value ? new Date(`${value}T12:00:00`) : new Date();
  const [shown, setShown] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const days = monthDays(shown.y, shown.m);
  const step = (by: number) => {
    const d = new Date(shown.y, shown.m + by, 1);
    setShown({ y: d.getFullYear(), m: d.getMonth() });
  };
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'narrow' }).format(
      new Date(2026, 10, 30 + i),
    ),
  );
  const arrow = (by: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={by < 0 ? '‹' : '›'}
      onPress={() => step(by)}
      hitSlop={8}
      style={{ padding: 8, transform: [{ scaleX: by < 0 ? -1 : 1 }] }}
    >
      <Icon name="next" color={colors.ink} size={18} />
    </Pressable>
  );
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        {arrow(-1)}
        <AppText variant="bodyStrong" center style={{ flex: 1, textTransform: 'capitalize' }}>
          {formatDate(new Date(shown.y, shown.m, 15), lang, 'month')}
        </AppText>
        {arrow(1)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {weekdays.map((w, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: narrow weekday letters repeat
          <AppText key={i} variant="small" center style={{ width: '14.28%', paddingVertical: 4 }}>
            {w}
          </AppText>
        ))}
        {days.map((d, i) => {
          // biome-ignore lint/suspicious/noArrayIndexKey: empty cells before the 1st have no day
          if (!d) return <View key={`pad${i}`} style={{ width: '14.28%' }} />;
          const on = d === value;
          const off = !!min && d < min;
          return (
            <Pressable
              key={d}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: off }}
              accessibilityLabel={formatDate(`${d}T12:00:00`, lang, 'medium')}
              disabled={off}
              onPress={() => onPick(d)}
              style={{ width: '14.28%', alignItems: 'center', paddingVertical: 3 }}
            >
              <View
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? colors.green : 'transparent',
                }}
              >
                <AppText
                  style={{
                    fontSize: 14,
                    fontWeight: on ? '800' : '600',
                    color: on ? '#ffffff' : off ? colors.muted : colors.ink,
                    opacity: off ? 0.45 : 1,
                  }}
                >
                  {Number(d.slice(8))}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
