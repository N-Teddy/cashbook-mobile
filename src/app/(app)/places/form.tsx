import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Place, type PlaceType } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, Notice, TextField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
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
  return place ? <Editor place={place} /> : null;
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
        style={({ pressed }) => ({ marginTop: 8, opacity: pressed ? 0.85 : 1 })}
      >
        <PlaceCover place={{ type, color, image: null, photo: shown }} height={128} radius={22} />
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
        error={fieldError('name')}
      />
      {unnamed ? (
        <View style={{ marginTop: 10 }}>
          <Notice kind="error" icon="warn" text={t('places.errors.name')} />
        </View>
      ) : null}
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
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 5,
                paddingVertical: 11,
                borderRadius: 16,
                borderWidth: on ? 2 : 1,
                borderColor: on ? colors.green : colors.line,
                backgroundColor: on ? colors.tints.mint.bg : colors.paper,
              }}
            >
              <Icon name={TYPE_ICON[k]} color={on ? colors.green : colors.ink} size={21} />
              <AppText style={{ fontSize: 12.5, fontWeight: '700' }}>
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
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {Object.entries(PLACE_COLORS).map(([key, hex]) => (
          <Pressable
            key={key}
            accessibilityRole="radio"
            accessibilityLabel={t(`places.colors.${key as keyof typeof PLACE_COLORS}`)}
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
      </BottomSheet>
    </Desk>
  );
}
