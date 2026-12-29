import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Place, type PlaceType } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, ListOutline, sink, TextField } from '@/components/ui';
import { ColorDots } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { mix } from '@/features/labels';
import { PersonOption } from '@/features/people/ui';
import {
  colorOf,
  handBackPlace,
  PLACE_COLORS,
  PLACE_TYPES,
  TYPE_ICON,
  usePlace,
} from '@/features/places';
import { PlaceCover } from '@/features/places/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
import { useTheme } from '@/theme';

/**
 * Add place, or Edit place with ?id= (design plNew / plEdit / plPhoto). With ?inline=1 it was
 * opened from an entry's place picker: the new place goes back to that entry.
 */
export default function PlaceForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return id ? <EditLoader id={id} /> : <Editor />;
}

function EditLoader({ id }: { id: string }) {
  const { place } = usePlace(id);
  const { t } = useI18n();
  if (place) return <Editor place={place} />;
  return (
    <Desk title={t('places.editTitle')} onBack={() => router.back()}>
      <ListOutline />
    </Desk>
  );
}

function Editor({ place }: { place?: Place }) {
  const params = useLocalSearchParams<{ inline?: string; name?: string }>();
  const inline = params.inline === '1';
  const { t } = useI18n();
  const { colors } = useTheme();
  const { submit, busy, fieldError } = useSubmit();
  const [name, setName] = useState(place?.name ?? params.name ?? '');
  const [type, setType] = useState<PlaceType>(place?.type ?? 'custom');
  const [note, setNote] = useState(place?.description ?? '');
  const [color, setColor] = useState(place ? colorOf(place) : PLACE_COLORS.forest);
  const [image, setImage] = useState(place?.image ?? null);
  const [photo, setPhoto] = useState<PickedPhoto>();
  const [choosing, setChoosing] = useState(false);
  const [unnamed, setUnnamed] = useState(false);

  const choose = async (source: 'library' | 'camera') => {
    setChoosing(false);
    const picked = await pickPhoto(source);
    if (picked) setPhoto(picked);
  };

  const save = async () => {
    if (!name.trim()) return setUnnamed(true);
    const body = { name: name.trim(), type, description: note.trim(), color };
    const r = await submit(
      async () => {
        const saved = place
          ? await api.patch('/places/{id}', {
              params: { id: place.id },
              // A removed photo goes back to the illustration.
              body: {
                ...body,
                ...(!image && !photo && place.image ? { image: null } : {}),
              } as never,
            })
          : await api.post('/places', { body });
        if (!photo) return saved;
        return api.post('/places/{id}/image', {
          params: { id: saved.data.id },
          body: photoForm(photo),
        }) as unknown as typeof saved;
      },
      { inline: ['ERR_VALIDATION'], quiet: !place },
    );
    if (!r.ok) return;
    if (inline) {
      handBackPlace(r.data);
      router.back();
    } else if (place) router.back();
    else router.replace({ pathname: '/places/[id]', params: { id: r.data.id, created: '1' } });
  };

  const shown = photo?.uri ?? image;
  return (
    <Desk
      title={t(place ? 'places.editTitle' : 'places.add')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t(place ? 'accounts.save' : inline ? 'places.saveUse' : 'places.save')}
          loading={busy}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(shown ? 'places.changePhoto' : 'places.addPhoto')}
        onPress={() => setChoosing(true)}
        style={({ pressed }) => ({ marginTop: 8, ...sink(pressed) })}
      >
        <PlaceCover place={{ type, color, image: null, photo: shown }} height={133} radius={20} />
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
            backgroundColor: '#15382fee',
          }}
        >
          <Icon name="camera" color="#ffffff" size={16} />
          <AppText style={{ fontSize: 12.5, fontWeight: '700', color: '#ffffff' }}>
            {t(shown ? 'places.changePhoto' : 'places.addPhoto')}
          </AppText>
        </View>
      </Pressable>
      <TextField
        label={t('places.name')}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setUnnamed(false);
        }}
        placeholder={t('places.namePlaceholder')}
        maxLength={100}
        error={unnamed ? t('places.errors.name') : fieldError('name')}
      />
      <AppText variant="label" style={{ marginTop: 20, marginBottom: 8, fontSize: 14 }}>
        {t('places.type')}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {PLACE_TYPES.map((k) => {
          const on = type === k;
          return (
            <Pressable
              key={k}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setType(k)}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: 'center',
                gap: 7,
                paddingVertical: 14,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: on ? colors.green : colors.line,
                backgroundColor: on ? mix(colors.green, colors.paper, 0.1) : colors.paper,
                ...sink(pressed),
              })}
            >
              <Icon name={TYPE_ICON[k]} color={on ? colors.link : colors.ink} size={22} />
              <AppText
                numberOfLines={1}
                style={{ fontSize: 12, fontWeight: '700', color: on ? colors.link : colors.ink }}
              >
                {t(`places.types.${k}`)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      <TextField
        label={t('accounts.optional', { label: t('places.note') })}
        value={note}
        onChangeText={setNote}
        placeholder={t('places.notePlaceholder')}
        maxLength={100}
        error={fieldError('description')}
      />
      <AppText variant="label" style={{ marginTop: 20, marginBottom: 8, fontSize: 14 }}>
        {t('places.color')}
      </AppText>
      <ColorDots
        colors={PLACE_COLORS}
        label={(k) => t(`places.colors.${k}`)}
        value={color}
        onChange={setColor}
      />

      <BottomSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        title={t('places.photoTitle')}
      >
        <PersonOption
          first
          icon="camera"
          tint="mint"
          label={t('places.takePhoto')}
          onPress={() => choose('camera')}
        />
        <PersonOption
          icon="grid"
          tint="mint"
          label={t('places.choosePhoto')}
          onPress={() => choose('library')}
        />
        {shown ? (
          <PersonOption
            icon="bin"
            tint="rose"
            danger
            label={t('places.removePhoto')}
            desc={t('places.removePhotoDesc')}
            onPress={() => {
              setPhoto(undefined);
              setImage(null);
              setChoosing(false);
            }}
          />
        ) : null}
        <View style={{ marginTop: 10 }}>
          <Button kind="link" label={t('common.cancel')} onPress={() => setChoosing(false)} />
        </View>
      </BottomSheet>
    </Desk>
  );
}
