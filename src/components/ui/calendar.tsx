import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { type TKey, useI18n } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';
import { feel } from '@/lib/haptics';
import { radius, useTheme } from '@/theme';
import { Button } from './button';
import { DashedLine } from './dashed';
import { fade, sink } from './press';
import { BottomSheet } from './sheet';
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

/** Both views share one height, so the sheet does not jump between months. */
const GRID = 302;

/** A month to pick one day in ("YYYY-MM-DD"), or its year to pick a month in; days outside `min` and `max` are off. */
export function Calendar({
  value,
  min,
  max,
  onPick,
}: {
  value: string | null;
  min?: string;
  max?: string;
  onPick: (day: string) => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const today = toIsoDate(new Date());
  const start = value ? new Date(`${value}T12:00:00`) : new Date();
  const [shown, setShown] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const [months, setMonths] = useState(false);
  const days = monthDays(shown.y, shown.m);
  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
  const step = (by: number) => {
    const d = new Date(shown.y, shown.m + by * (months ? 12 : 1), 1);
    setShown({ y: d.getFullYear(), m: d.getMonth() });
  };
  /** Whether every day from the 1st of month `m` until the 1st of `next` is out of range. */
  const out = (y: number, m: number, next = m + 1) =>
    (!!min && toIsoDate(new Date(y, next, 0)) < min) ||
    (!!max && toIsoDate(new Date(y, m, 1)) > max);
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 10, 30 + i)),
  );
  const arrow = (by: 1 | -1) => {
    const off = months ? out(shown.y + by, 0, 12) : out(shown.y, shown.m + by);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(by < 0 ? 'common.previous' : 'common.next')}
        accessibilityState={{ disabled: off }}
        disabled={off}
        onPress={() => {
          feel('tap');
          step(by);
        }}
        hitSlop={8}
        style={({ pressed }) => ({
          width: 38,
          height: 38,
          borderRadius: 19,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
          opacity: off ? 0.35 : 1,
        })}
      >
        <Icon name={by < 0 ? 'back' : 'next'} color={colors.ink} size={17} />
      </Pressable>
    );
  };
  const box = {
    height: GRID,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  } as const;
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        {arrow(-1)}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: months }}
          onPress={() => setMonths(!months)}
          hitSlop={8}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            ...fade(pressed),
          })}
        >
          <AppText
            variant="bodyStrong"
            style={{ fontWeight: '800', textTransform: 'capitalize', letterSpacing: -0.4 }}
          >
            {months ? shown.y : formatDate(new Date(shown.y, shown.m, 15), lang, 'month')}
          </AppText>
          <View style={{ transform: [{ rotate: months ? '180deg' : '0deg' }] }}>
            <Icon name="down" color={colors.ink} size={15} />
          </View>
        </Pressable>
        {arrow(1)}
      </View>
      {months ? (
        <View
          style={[box, { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'space-between' }]}
        >
          {[...Array(12).keys()].map((m) => {
            const on =
              !!value && value.slice(0, 7) === toIsoDate(new Date(shown.y, m, 1)).slice(0, 7);
            const off = out(shown.y, m);
            return (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected: on, disabled: off }}
                disabled={off}
                onPress={() => {
                  setShown({ y: shown.y, m });
                  setMonths(false);
                }}
                style={({ pressed }) => ({
                  width: '33.33%',
                  height: 66,
                  borderRadius: 16,
                  alignItems: 'center',
                  justifyContent: 'center',
                  // The brand pair, not the setup card's fixed green: that one sinks into the night sheet.
                  backgroundColor: on ? colors.green : pressed ? colors.pressedBg : 'transparent',
                  opacity: off ? 0.32 : 1,
                })}
              >
                <AppText
                  variant="label"
                  style={{
                    fontSize: 15,
                    textTransform: 'capitalize',
                    color: on ? colors.onGreen : colors.ink,
                  }}
                >
                  {new Intl.DateTimeFormat(locale, { month: 'short' }).format(
                    new Date(shown.y, m, 1),
                  )}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <View style={box}>
          <View style={{ flexDirection: 'row', height: 28, alignItems: 'center' }}>
            {weekdays.map((w) => (
              <AppText
                key={w}
                variant="small"
                center
                style={{ width: '14.28%', fontSize: 11.5, textTransform: 'capitalize' }}
              >
                {w.slice(0, 2)}
              </AppText>
            ))}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <DashedLine color={colors.line} />
            {days.map((d, i) => {
              // biome-ignore lint/suspicious/noArrayIndexKey: empty cells before the 1st have no day
              if (!d) return <View key={`pad${i}`} style={{ width: '14.28%', height: 43 }} />;
              const on = d === value;
              const off = (!!min && d < min) || (!!max && d > max);
              return (
                <Pressable
                  key={d}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on, disabled: off }}
                  accessibilityLabel={formatDate(`${d}T12:00:00`, lang, 'medium')}
                  disabled={off}
                  onPress={() => {
                    feel('tap');
                    onPick(d);
                  }}
                  style={({ pressed }) => ({
                    width: '14.28%',
                    height: 43,
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...fade(pressed),
                  })}
                >
                  <View
                    style={{
                      width: 37,
                      height: 37,
                      borderRadius: 19,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: on ? colors.green : 'transparent',
                      // Today is ringed (design .calDay.today).
                      borderWidth: d === today && !on ? 1.6 : 0,
                      borderStyle: 'dashed',
                      borderColor: '#db9a34',
                    }}
                  >
                    <AppText
                      style={{
                        fontSize: 14.5,
                        fontWeight: on ? '800' : '600',
                        color: on ? colors.onGreen : colors.ink,
                        opacity: off ? 0.32 : 1,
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
      )}
    </View>
  );
}

/** Clamped to the target month, so 31 January plus one month is 28 February. */
export function addMonths(day: Date, n: number) {
  const last = new Date(day.getFullYear(), day.getMonth() + n + 1, 0).getDate();
  return new Date(day.getFullYear(), day.getMonth() + n, Math.min(day.getDate(), last));
}

type Shortcut = { label: TKey; day: string };
const at = (now: Date, days: number) =>
  toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
/** Quick choices over the calendar: past entries, or dates to come (design dateShortcuts). */
const SHORTCUTS: Record<'entry' | 'future', (now: Date) => Shortcut[]> = {
  entry: (now) => [
    { label: 'accounts.today', day: at(now, 0) },
    { label: 'accounts.yesterday', day: at(now, -1) },
  ],
  future: (now) => [
    { label: 'dates.week', day: at(now, 7) },
    { label: 'dates.month', day: toIsoDate(addMonths(now, 1)) },
    { label: 'dates.quarter', day: toIsoDate(addMonths(now, 3)) },
    { label: 'dates.year', day: toIsoDate(addMonths(now, 12)) },
  ],
};

/**
 * Date sheet (design openDate()): shortcuts, then the calendar. `entry` takes days until today,
 * `future` days from today on; `onClear` offers to have no date.
 */
export function DaySheet({
  visible,
  title,
  value,
  kind = 'entry',
  min,
  onPick,
  onClear,
  onClose,
}: {
  visible: boolean;
  title: string;
  value: string | null;
  kind?: 'entry' | 'future' | 'any';
  /** First day that can be chosen, for the end of a range. */
  min?: string;
  onPick: (day: string) => void;
  onClear?: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const now = new Date();
  const today = toIsoDate(now);
  const pick = (day: string) => {
    onPick(day);
    onClose();
  };
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <AppText variant="heading" center style={{ fontSize: 23, marginBottom: 14 }}>
        {title}
      </AppText>
      {kind === 'any' ? null : (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 7,
            marginBottom: 12,
          }}
        >
          {SHORTCUTS[kind](now).map(({ label, day }) => {
            const on = day === value;
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => {
                  feel('tap');
                  pick(day);
                }}
                style={({ pressed }) => ({
                  height: 35,
                  paddingHorizontal: 12,
                  borderRadius: 19,
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: on ? colors.green : colors.line,
                  backgroundColor: on ? colors.green : colors.paper,
                  ...sink(pressed, 0.93),
                })}
              >
                <AppText
                  variant="label"
                  style={{ fontSize: 12.5, color: on ? colors.onGreen : colors.ink }}
                >
                  {t(label)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      )}
      <Calendar
        value={value}
        min={min ?? (kind === 'future' ? today : undefined)}
        max={kind === 'entry' ? today : undefined}
        onPick={pick}
      />
      {onClear && value ? (
        <View style={{ marginTop: 10 }}>
          <Button
            kind="link"
            label={t('dates.clear')}
            onPress={() => {
              onClear();
              onClose();
            }}
          />
        </View>
      ) : null}
    </BottomSheet>
  );
}

/** Label over a box with a date, opening the date sheet (design dateField()). */
export function DateField({
  label,
  title,
  value,
  kind,
  min,
  onChange,
  optional,
}: {
  label: string;
  /** Of the sheet. */
  title: string;
  value: string | null;
  kind?: 'entry' | 'future' | 'any';
  min?: string;
  onChange: (day: string | null) => void;
  /** The date can be cleared. */
  optional?: boolean;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const text = value ? formatDate(value, lang, 'medium') : t('dates.choose');
  return (
    <View style={{ marginTop: 18 }}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}: ${text}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          marginTop: 9,
          height: 57,
          paddingHorizontal: 16,
          borderRadius: radius.field,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 11,
        })}
      >
        <Icon name="calendar" color={colors.green} size={19} />
        <AppText variant="body" style={{ flex: 1, color: colors.fieldText }}>
          {text}
        </AppText>
        <Icon name="down" color={colors.muted} size={16} />
      </Pressable>
      <DaySheet
        visible={open}
        title={title}
        value={value}
        kind={kind}
        min={min}
        onPick={onChange}
        onClear={optional ? () => onChange(null) : undefined}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}
