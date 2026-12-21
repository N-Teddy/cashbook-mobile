import { useState } from 'react';
import { View } from 'react-native';
import { api, type Collection } from '@/api';
import { AppText, BottomSheet, Button, DateField, PickRow } from '@/components/ui';
import { Token } from '@/features/home/ui';
import { PersonConfirm, PersonOption } from '@/features/people/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';
import { type Duration, dayOf, focusUntil } from './index';
import { CollectionTitle } from './ui';

const today = () => toIsoDate(new Date());

/**
 * Start, switch or end Focus Mode for `c` (design focusStart / focusSwitch / focusDuration /
 * focusDate / focusStop). `current` is the collection in focus now, if any.
 */
export function FocusFlow({
  c,
  current,
  onClose,
  onDone,
  onStart,
  starting,
}: {
  c: Pick<Collection, 'id' | 'name' | 'cover' | 'image' | 'startDate' | 'endDate'>;
  current: Collection | null | undefined;
  onClose: () => void;
  onDone?: () => void;
  /** For a collection that does not exist yet: the form saves it, then starts the focus. */
  onStart?: (until?: string) => void;
  starting?: boolean;
}) {
  const { t, lang } = useI18n();
  const { submit, busy } = useSubmit();
  const hasEnd = !!c.endDate && dayOf(c.endDate) >= today();
  const [duration, setDuration] = useState<Duration>(hasEnd ? 'end' : 'off');
  const [day, setDay] = useState(hasEnd ? dayOf(c.endDate) : today());
  const [choosing, setChoosing] = useState(false);
  const longDay = (d: string) => formatDate(`${dayOf(d)}T12:00:00`, lang, 'medium');

  if (current && current.id === c.id)
    return (
      <PersonConfirm
        visible
        onClose={onClose}
        busy={busy}
        icon="focus"
        tint="gold"
        title={t('collections.focus.stopTitle')}
        text={t('collections.focus.stopText', { name: c.name })}
        action={t('collections.focus.end')}
        other={{ label: t('collections.focus.keep'), onPress: onClose }}
        onConfirm={async () => {
          const r = await submit(() =>
            api.post('/collections/{id}/unfocus', { params: { id: c.id } }),
          );
          if (r.ok) onDone?.();
        }}
      />
    );

  const start = async () => {
    const until = focusUntil(duration, c.endDate, day);
    if (onStart) return onStart(until);
    const r = await submit(() =>
      api.post('/collections/{id}/focus', {
        params: { id: c.id },
        body: until ? { until } : {},
      } as never),
    );
    if (r.ok) onDone?.();
  };

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title={t(
        choosing
          ? 'collections.focus.howLong'
          : current
            ? 'collections.focus.switchTitle'
            : 'collections.focus.startTitle',
      )}
    >
      {choosing ? (
        <>
          {(['off', 'today', ...(hasEnd ? ['end' as const] : []), 'date'] as Duration[]).map(
            (d, i) => (
              <PickRow
                key={d}
                first={!i}
                stays
                leading={<Token icon="clock" tint="mint" size={46} iconSize={22} round />}
                title={t(`collections.durations.${d}`)}
                sub={d === 'end' && c.endDate ? longDay(c.endDate) : undefined}
                on={duration === d}
                onPress={() => setDuration(d)}
              />
            ),
          )}
          {duration === 'date' ? (
            <DateField
              label={t('collections.focus.endOn')}
              title={t('collections.focus.endOn')}
              value={day}
              kind="future"
              onChange={(d) => setDay(d ?? today())}
            />
          ) : null}
          <View style={{ marginTop: 18 }}>
            <Button label={t('collections.focus.useDuration')} onPress={() => setChoosing(false)} />
          </View>
        </>
      ) : (
        <>
          <CollectionTitle c={c} />
          <AppText center style={{ marginBottom: 6 }}>
            {current ? `${t('collections.focus.replace', { name: current.name })} ` : ''}
            {t('collections.focus.startText')}
          </AppText>
          <PersonOption
            first
            icon="clock"
            tint="sky"
            label={t('collections.focus.duration')}
            desc={duration === 'date' ? longDay(day) : t(`collections.durations.${duration}`)}
            onPress={() => setChoosing(true)}
          />
          <View style={{ marginTop: 8, gap: 4 }}>
            <Button
              label={t(current ? 'collections.focus.switch' : 'collections.focus.start')}
              loading={busy || starting}
              onPress={start}
            />
            <Button kind="link" label={t('common.cancel')} onPress={onClose} />
          </View>
        </>
      )}
    </BottomSheet>
  );
}
