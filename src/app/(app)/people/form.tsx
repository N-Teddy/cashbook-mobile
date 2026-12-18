import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, TextField } from '@/components/ui';
import { SheetOption } from '@/features/accounts/ui';
import { Desk } from '@/features/home/desk';
import { usePerson } from '@/features/people';
import { PersonAvatar } from '@/features/people/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
import { useTheme } from '@/theme';

/** Add or edit a person (design pCreate / pEdit / pPhoto). `name`/`phone` prefill from a contact. */
export default function PersonForm() {
  const params = useLocalSearchParams<{ id?: string; name?: string; phone?: string }>();
  const editing = !!params.id;
  const { t } = useI18n();
  const { colors } = useTheme();
  const { person } = usePerson(params.id ?? '');
  const { submit, busy } = useSubmit();
  const [name, setName] = useState(params.name ?? '');
  const [phone, setPhone] = useState(params.phone ?? '');
  const [relationship, setRelationship] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [photo, setPhoto] = useState<PickedPhoto | null>(null);
  const [choosing, setChoosing] = useState(false);

  // Fill the form once the person arrives (edit mode only).
  useEffect(() => {
    if (!person) return;
    setName(person.name);
    setPhone(person.phone ?? '');
    setRelationship(person.relationship ?? '');
    setNotes(person.notes ?? '');
    setImage(person.image);
  }, [person]);

  const choose = async (source: 'library' | 'camera') => {
    setChoosing(false);
    const picked = await pickPhoto(source, { square: true });
    if (picked) setPhoto(picked);
  };

  const save = async () => {
    const fields = {
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim(),
      notes: notes.trim(),
    };
    const r = await submit(async () => {
      const saved = params.id
        ? await api.patch('/people/{id}', {
            params: { id: params.id },
            // Cleared fields and a removed photo are sent as null.
            body: {
              name: fields.name,
              phone: fields.phone || null,
              relationship: fields.relationship || null,
              notes: fields.notes || null,
              ...(!image && !photo && person?.image ? { image: null } : {}),
            } as never,
          })
        : await api.post('/people', {
            body: Object.fromEntries(Object.entries(fields).filter(([, v]) => v)) as typeof fields,
          });
      if (!photo) return saved;
      await api.post('/people/{id}/image', {
        params: { id: saved.data.id },
        body: photoForm(photo),
      });
      return saved;
    });
    if (!r.ok) return;
    if (editing) router.back();
    else router.replace({ pathname: '/people/[id]', params: { id: r.data.id } });
  };

  const shown = photo?.uri ?? image;
  return (
    <Desk
      title={t(editing ? 'people.edit' : params.name ? 'people.reviewContact' : 'people.add')}
      onBack={() => router.back()}
      footer={
        <Button
          label={t(editing ? 'people.saveChanges' : 'people.save')}
          disabled={!name.trim() || (editing && !person)}
          loading={busy}
          onPress={save}
        />
      }
    >
      <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 6 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('people.changePhoto')}
          onPress={() => setChoosing(true)}
        >
          <PersonAvatar person={{ name: name || '?', image: shown }} size={94} />
          <View
            style={{
              position: 'absolute',
              right: -2,
              bottom: 0,
              width: 40,
              height: 40,
              borderRadius: 20,
              borderWidth: 3,
              borderColor: colors.bg,
              backgroundColor: colors.green,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="camera" color={colors.bg} size={17} />
          </View>
        </Pressable>
        {params.name ? (
          <AppText variant="small" style={{ marginTop: 10 }}>
            {t('people.fromPhone')}
          </AppText>
        ) : null}
      </View>
      <TextField
        label={t('people.fullName')}
        value={name}
        onChangeText={setName}
        placeholder={t('people.namePlaceholder')}
        maxLength={100}
      />
      <TextField
        label={t('accounts.optional', { label: t('people.phone') })}
        value={phone}
        onChangeText={setPhone}
        placeholder="+237 6XX XXX XXX"
        keyboardType="phone-pad"
        maxLength={30}
      />
      <TextField
        label={t('accounts.optional', { label: t('people.relationship') })}
        value={relationship}
        onChangeText={setRelationship}
        placeholder={t('people.relationshipPlaceholder')}
        maxLength={50}
      />
      <TextField
        label={t('accounts.optional', { label: t('people.notes') })}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('people.notesPlaceholder')}
        maxLength={500}
      />

      <BottomSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        title={t('people.changePhoto')}
      >
        <SheetOption
          icon="folder"
          label={t('people.choosePhoto')}
          onPress={() => choose('library')}
        />
        <SheetOption icon="camera" label={t('people.takePhoto')} onPress={() => choose('camera')} />
        {shown ? (
          <SheetOption
            icon="bin"
            danger
            label={t('people.removePhoto')}
            onPress={() => {
              setPhoto(null);
              setImage(null);
              setChoosing(false);
            }}
          />
        ) : null}
      </BottomSheet>
    </Desk>
  );
}
