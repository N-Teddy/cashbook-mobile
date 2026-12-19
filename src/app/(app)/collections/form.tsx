import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Collection } from '@/api';
import { COVERS, type Cover } from '@/art/collection';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  Calendar,
  ListRow,
  Notice,
  TextField,
  Toggle,
} from '@/components/ui';
import { Chips } from '@/features/accounts/ui';
import {
  COLLECTION_COLORS,
  colorOf,
  coverOf,
  datesText,
  dayOf,
  focusUntil,
  handBackCollection,
  useCollection,
} from '@/features/collections';
import { CollectionCover, coverKey } from '@/features/collections/ui';
import { Desk } from '@/features/home/desk';
import { Token } from '@/features/home/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/theme';

/**
 * New collection (after presets, ?cover=), or Edit with ?id= (design coNew / coEdit / coCover /
 * coDates / coNewFocus). ?inline=1 hands the new collection back to the entry that asked for it.
 */
export default function CollectionForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return id ? <EditLoader id={id} /> : <Editor />;
}

function EditLoader({ id }: { id: string }) {
  const { collection } = useCollection(id);
  return collection ? <Editor c={collection} /> : null;
}

function Editor({ c }: { c?: Collection }) {
  const params = useLocalSearchParams<{ cover?: string; inline?: string; focus?: string }>();
  const inline = params.inline === '1';
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { submit, busy, fieldError } = useSubmit();
  const [name, setName] = useState(c?.name ?? '');
  const [note, setNote] = useState(c?.description ?? '');
  const [cover, setCover] = useState<Cover>(
    c ? coverOf(c) : coverOf({ cover: params.cover ?? null }),
  );
  const [color, setColor] = useState(c ? colorOf(c) : COLLECTION_COLORS.green);
  const [start, setStart] = useState(dayOf(c?.startDate));
  const [end, setEnd] = useState(dayOf(c?.endDate));
  const [image, setImage] = useState(c?.image ?? null);
  const [photo, setPhoto] = useState<PickedPhoto>();
  const [focus, setFocus] = useState(params.focus === '1');
  const [sheet, setSheet] = useState<'cover' | 'dates' | null>(null);
  const [range, setRange] = useState({ start, end, side: 'start' as 'start' | 'end' });
  const [error, setError] = useState<string>();

  const shown = photo?.uri ?? image;
  const dates = datesText({ startDate: start || null, endDate: end || null }, lang, t);

  const save = async () => {
    if (!name.trim()) return setError(t('collections.errors.name'));
    const body = {
      name: name.trim(),
      description: note.trim() || (c ? null : undefined),
      cover,
      color,
      startDate: start || (c ? null : undefined),
      endDate: end || (c ? null : undefined),
      ...(c && !image && !photo && c.image ? { image: null } : {}),
    };
    const r = await submit(
      async () => {
        let saved = c
          ? await api.patch('/collections/{id}', { params: { id: c.id }, body: body as never })
          : await api.post('/collections', { body: body as never });
        if (photo)
          saved = (await api.post('/collections/{id}/image', {
            params: { id: saved.data.id },
            body: photoForm(photo),
          } as never)) as unknown as typeof saved;
        if (focus && !c) {
          const until = focusUntil(end ? 'end' : 'off', end || null, end);
          await api.post('/collections/{id}/focus', {
            params: { id: saved.data.id },
            body: until ? { until } : {},
          } as never);
        }
        return saved;
      },
      { inline: ['ERR_VALIDATION'], quiet: !c },
    );
    if (!r.ok) return;
    if (inline) {
      handBackCollection(r.data);
      router.back();
    } else if (c) router.back();
    else
      router.replace({
        pathname: '/collections/[id]',
        params: { id: r.data.id, notice: focus ? 'focus' : 'created' },
      });
  };

  return (
    <Desk
      title={t(c ? 'collections.editTitle' : 'collections.new')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t(
            c ? 'accounts.save' : inline ? 'collections.createSelect' : 'collections.create',
          )}
          loading={busy}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('collections.changeCover')}
        onPress={() => setSheet('cover')}
        style={({ pressed }) => ({ marginTop: 8, opacity: pressed ? 0.85 : 1 })}
      >
        <CollectionCover c={{ cover, image: null, photo: shown }} height={138} radius={22} />
        <View
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingVertical: 7,
            paddingHorizontal: 12,
            borderRadius: 18,
            backgroundColor: colors.paper,
          }}
        >
          <Icon name="camera" color={colors.ink} size={16} />
          <AppText style={{ fontSize: 13, fontWeight: '700' }}>
            {t('collections.changeCover')}
          </AppText>
        </View>
      </Pressable>
      <TextField
        label={t('collections.name')}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError(undefined);
        }}
        placeholder={t('collections.namePlaceholder')}
        maxLength={100}
        error={fieldError('name')}
      />
      <TextField
        label={t('accounts.optional', { label: t('collections.description') })}
        value={note}
        onChangeText={setNote}
        placeholder={t('collections.descriptionPlaceholder')}
        maxLength={500}
        error={fieldError('description')}
      />
      <AppText variant="label" style={{ marginTop: 20, fontSize: 14 }}>
        {t('accounts.optional', { label: t('collections.dates') })}
      </AppText>
      <ListRow
        leading={<Token icon="calendar" tint="sky" size={38} />}
        title={dates ?? t('collections.noDates')}
        trailing={<Icon name="next" color={colors.muted} size={17} />}
        onPress={() => {
          setRange({ start, end, side: 'start' });
          setSheet('dates');
        }}
      />
      <AppText variant="label" style={{ marginTop: 20, marginBottom: 8, fontSize: 14 }}>
        {t('places.color')}
      </AppText>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Object.entries(COLLECTION_COLORS).map(([key, hex]) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={t(`collections.colors.${key as keyof typeof COLLECTION_COLORS}`)}
            accessibilityState={{ checked: color === hex }}
            onPress={() => setColor(hex)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: hex,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 3,
              borderColor: color === hex ? colors.paper : 'transparent',
            }}
          >
            {color === hex ? <Icon name="check" color="#ffffff" size={20} /> : null}
          </Pressable>
        ))}
      </View>
      {!c && !inline ? (
        <ListRow
          leading={<Token icon="focus" tint="mint" size={38} />}
          title={t('collections.focus.start')}
          subtitle={t('collections.focus.toggleHint')}
          trailing={
            <Toggle label={t('collections.focus.start')} value={focus} onChange={setFocus} />
          }
          onPress={() => setFocus(!focus)}
        />
      ) : null}
      {error ? (
        <View style={{ marginTop: 12 }}>
          <Notice kind="error" icon="warn" text={error} />
        </View>
      ) : null}

      <BottomSheet
        visible={sheet === 'cover'}
        onClose={() => setSheet(null)}
        title={t('collections.chooseCover')}
      >
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {COVERS.map((k) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              onPress={() => {
                setCover(k);
                setPhoto(undefined);
                setImage(null);
                setSheet(null);
              }}
              style={{
                width: '31%',
                padding: 5,
                borderRadius: 15,
                borderWidth: cover === k && !shown ? 2 : 1,
                borderColor: cover === k && !shown ? colors.green : colors.line,
              }}
            >
              <CollectionCover c={{ cover: k, image: null }} height={54} radius={11} />
              <AppText variant="small" center style={{ marginTop: 4, fontSize: 12 }}>
                {t(coverKey(k))}
              </AppText>
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 16, gap: 8 }}>
          <Button
            kind="secondary"
            icon="camera"
            label={t('collections.uploadPhoto')}
            onPress={async () => {
              setSheet(null);
              const picked = await pickPhoto('library');
              if (picked) setPhoto(picked);
            }}
          />
          <Button kind="link" label={t('common.cancel')} onPress={() => setSheet(null)} />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={sheet === 'dates'}
        onClose={() => setSheet(null)}
        title={t('collections.datesTitle')}
      >
        <AppText tone="muted" style={{ marginBottom: 12 }}>
          {t('collections.datesLead')}
        </AppText>
        <Chips
          items={['start', 'end'] as const}
          value={range.side}
          label={(k) =>
            `${t(k === 'start' ? 'collections.startDate' : 'collections.endDate')}${
              range[k] ? ` · ${formatDate(`${range[k]}T12:00:00`, lang, 'short')}` : ''
            }`
          }
          onChange={(side) => setRange({ ...range, side })}
          spread
        />
        <View style={{ marginTop: 12 }}>
          <Calendar
            key={range.side}
            value={range[range.side] || null}
            min={range.side === 'end' ? range.start || undefined : undefined}
            onPick={(d) =>
              setRange({
                ...range,
                [range.side]: d,
                // Picking a start after the end clears the end.
                ...(range.side === 'start' && range.end && d > range.end ? { end: '' } : {}),
                side: 'end',
              })
            }
          />
        </View>
        <View style={{ marginTop: 16, gap: 4 }}>
          <Button
            label={t('collections.applyDates')}
            onPress={() => {
              setStart(range.start);
              setEnd(range.end);
              setSheet(null);
            }}
          />
          <Button
            kind="link"
            label={t('collections.clearDates')}
            onPress={() => {
              setStart('');
              setEnd('');
              setSheet(null);
            }}
          />
        </View>
      </BottomSheet>
    </Desk>
  );
}
