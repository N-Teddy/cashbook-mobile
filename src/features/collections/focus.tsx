import { useState } from 'react';
import { View } from 'react-native';
import { api, type Collection } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, Calendar, ListRow, Notice } from '@/components/ui';
import { Token } from '@/features/home/ui';
import { PersonConfirm } from '@/features/people/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, toIsoDate } from '@/lib/format';
import { useTheme } from '@/theme';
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
  visible,
  onClose,
  onDone,
}: {
  c: Collection;
  current: Collection | null | undefined;
  visible: boolean;
  onClose: () => void;
  onDone: (on: boolean) => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { submit, busy } = useSubmit();
  const ending = current?.id === c.id;
  const hasEnd = !!c.endDate && dayOf(c.endDate) >= today();
  const [duration, setDuration] = useState<Duration>(hasEnd ? 'end' : 'off');
  const [day, setDay] = useState(dayOf(c.endDate) || today());
  const [choosing, setChoosing] = useState(false);
  const label = (d: Duration) =>
    d === 'date' ? formatDate(`${day}T12:00:00`, lang, 'medium') : t(`collections.durations.${d}`);

  if (ending)
    return (
      <PersonConfirm
        visible={visible}
        onClose={onClose}
        busy={busy}
        icon="focus"
        tint="gold"
        title={t('collections.focus.stopTitle')}
        text={t('collections.focus.stopText', { name: c.name })}
        action={t('collections.focus.end')}
        onConfirm={async () => {
          const r = await submit(() =>
            api.post('/collections/{id}/unfocus', { params: { id: c.id } }),
          );
          if (r.ok) onDone(false);
        }}
      />
    );

  const start = async () => {
    const until = focusUntil(duration, c.endDate, day);
    const r = await submit(() =>
      api.post('/collections/{id}/focus', {
        params: { id: c.id },
        body: until ? { until } : {},
      } as never),
    );
    if (r.ok) onDone(true);
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={() => {
        setChoosing(false);
        onClose();
      }}
      title={
        choosing
          ? t('collections.focus.howLong')
          : t(current ? 'collections.focus.switchTitle' : 'collections.focus.startTitle')
      }
    >
      {choosing ? (
        <>
          {(['off', 'today', ...(hasEnd ? ['end' as const] : []), 'date'] as Duration[]).map(
            (d) => (
              <ListRow
                key={d}
                leading={<Token icon="clock" tint="mint" size={38} />}
                title={t(`collections.durations.${d}`)}
                subtitle={
                  d === 'end' && c.endDate
                    ? formatDate(`${dayOf(c.endDate)}T12:00:00`, lang, 'medium')
                    : undefined
                }
                trailing={
                  duration === d ? <Icon name="check" color={colors.green} size={18} /> : undefined
                }
                onPress={() => setDuration(d)}
              />
            ),
          )}
          {duration === 'date' ? (
            <View style={{ marginTop: 14 }}>
              <Calendar value={day} min={today()} onPick={setDay} />
            </View>
          ) : null}
          <View style={{ marginTop: 18 }}>
            <Button label={t('collections.focus.useDuration')} onPress={() => setChoosing(false)} />
          </View>
        </>
      ) : (
        <>
          <CollectionTitle c={c} />
          <AppText tone="muted">
            {current ? `${t('collections.focus.replace', { name: current.name })} ` : ''}
            {t('collections.focus.startText')}
          </AppText>
          <ListRow
            leading={<Token icon="clock" tint="sky" size={38} />}
            title={t('collections.focus.duration')}
            subtitle={label(duration)}
            trailing={<Icon name="next" color={colors.muted} size={17} />}
            onPress={() => setChoosing(true)}
          />
          {c.endDate && dayOf(c.endDate) < today() ? (
            <View style={{ marginTop: 12 }}>
              <Notice text={t('collections.focus.ended')} />
            </View>
          ) : null}
          <View style={{ marginTop: 18, gap: 4 }}>
            <Button
              icon="focus"
              label={t(current ? 'collections.focus.switch' : 'collections.focus.start')}
              loading={busy}
              onPress={start}
            />
            <Button kind="link" label={t('common.cancel')} onPress={onClose} />
          </View>
        </>
      )}
    </BottomSheet>
  );
}
