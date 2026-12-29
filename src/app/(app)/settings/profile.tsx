import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, SelectField, sink, TextField } from '@/components/ui';
import { Desk } from '@/features/home/desk';
import { useProfiles } from '@/features/profiles';
import { Avatar } from '@/features/profiles/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
import { useTheme } from '@/theme';

/** Name and photo of the open profile (design stProfile). Its country and currency are shown, not changed. */
export default function ProfileSettings() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { active: profile, place } = useProfiles();
  const { submit, busy, fieldError } = useSubmit();
  // Untouched, the field shows the saved name.
  const [typed, setTyped] = useState<string>();
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [checked, setChecked] = useState(false);
  const name = typed ?? profile?.name ?? '';

  const choose = async () => {
    const picked = await pickPhoto('library', { square: true });
    if (picked) setPhoto(picked);
  };

  const save = async () => {
    setChecked(true);
    if (!profile || !name.trim()) return;
    const params = { id: profile.id };
    const r = await submit(async () => {
      const saved = await api.patch('/profiles/{id}', { params, body: { name: name.trim() } });
      // After the name: a refused name must not leave a new face on the old one.
      if (photo) await api.post('/profiles/{id}/avatar', { params, body: photoForm(photo) });
      return saved;
    });
    if (r.ok) router.back();
  };

  return (
    <Desk
      title={t('settings.namePhoto')}
      onBack={() => router.back()}
      float
      footer={
        <Button
          label={t('settings.saveChanges')}
          loading={busy}
          disabled={!profile}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('setup.changePhoto')}
        onPress={choose}
        style={({ pressed }) => ({
          alignSelf: 'center',
          alignItems: 'center',
          gap: 9,
          marginTop: 14,
          ...sink(pressed),
        })}
      >
        <View>
          {photo ? (
            <Image
              source={{ uri: photo.uri }}
              style={{ width: 86, height: 86, borderRadius: 43 }}
            />
          ) : (
            <Avatar profile={profile} size={86} />
          )}
          <View
            style={{
              position: 'absolute',
              right: -5,
              bottom: -2,
              width: 34,
              height: 34,
              borderRadius: 17,
              backgroundColor: colors.green,
              borderWidth: 3,
              borderColor: colors.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" color={colors.onGreen} size={18} />
          </View>
        </View>
        <AppText variant="label" tone="link">
          {t('setup.changePhoto')}
        </AppText>
      </Pressable>
      <TextField
        label={t('settings.name')}
        value={name}
        onChangeText={setTyped}
        maxLength={40}
        autoCapitalize="words"
        error={checked && !name.trim() ? t('settings.nameRequired') : fieldError('name')}
      />
      <SelectField label={t('settings.place')} value={place(profile)} locked />
      <AppText variant="small" style={{ marginTop: 9 }}>
        {t('settings.placeHint', { currency: profile?.currency ?? '' })}
      </AppText>
    </Desk>
  );
}
