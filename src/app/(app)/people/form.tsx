import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api';
import { AppText, BottomSheet, Button, Notice, sink, TextField } from '@/components/ui';
import { SheetOption } from '@/features/accounts/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { type Loan, reopenLoan } from '@/features/home/quick-add';
import { Token } from '@/features/home/ui';
import { usePerson } from '@/features/people';
import { PersonAvatar } from '@/features/people/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PhoneContact, type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
import { useTheme } from '@/theme';

const photoOf = (c?: PhoneContact): PickedPhoto | null =>
  c?.image ? { uri: c.image, mimeType: 'image/jpeg', fileName: `contact-${c.id}.jpg` } : null;

/**
 * Add or edit a person (design pCreate / pEdit / pPhoto). `contacts`: people to review in turn.
 * `next`: started from the + sheet, which goes on to the loan with this person (design pWhoCreate).
 */
export default function PersonForm() {
  const params = useLocalSearchParams<{
    id?: string;
    contacts?: string;
    next?: Loan;
    name?: string;
  }>();
  const editing = !!params.id;
  const [queue] = useState<PhoneContact[]>(() => JSON.parse(params.contacts ?? '[]'));
  const [at, setAt] = useState(0);
  const importing = queue.length > 0;
  const { t } = useI18n();
  const { colors } = useTheme();
  const { person } = usePerson(params.id ?? '');
  const { submit, busy } = useSubmit();
  const [name, setName] = useState(queue[0]?.name ?? params.name ?? '');
  const [phone, setPhone] = useState(queue[0]?.phone ?? '');
  const [relationship, setRelationship] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [photo, setPhoto] = useState<PickedPhoto | null>(() => photoOf(queue[0]));
  const [choosing, setChoosing] = useState(false);
  // Saved but its photo failed to upload: trying again must not add the person twice.
  const savedId = useRef(params.id);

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
      const saved = savedId.current
        ? await api.patch('/people/{id}', {
            params: { id: savedId.current },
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
      savedId.current = saved.data.id;
      if (!photo) return saved;
      await api.post('/people/{id}/image', {
        params: { id: saved.data.id },
        body: photoForm(photo),
      });
      return saved;
    });
    if (!r.ok) return;
    const next = queue[at + 1];
    if (next) {
      savedId.current = undefined;
      setAt(at + 1);
      setName(next.name);
      setPhone(next.phone ?? '');
      setPhoto(photoOf(next));
      setRelationship('');
      setNotes('');
      return;
    }
    if (params.next) {
      // One person goes straight on to the loan; several go back to the sheet's list to choose.
      if (queue.length < 2)
        return router.replace({
          pathname: '/people/record',
          params: { id: r.data.id, kind: params.next, from: 'quick' },
        });
      router.dismissAll();
      return reopenLoan(params.next);
    }
    if (importing) return router.dismissTo('/people');
    if (editing) router.back();
    else router.replace({ pathname: '/people/[id]', params: { id: r.data.id } });
  };

  const shown = photo?.uri ?? image;
  const back = () => {
    router.back();
    if (params.next && !importing) reopenLoan(params.next);
  };
  return (
    <Desk
      title={t(editing ? 'people.edit' : 'people.add')}
      heading={
        importing ? (
          <FlowHead
            title={t('people.reviewContact')}
            steps={['people.stepChoose', 'people.stepReview']}
            n={2}
            onBack={() => router.back()}
          />
        ) : undefined
      }
      onBack={back}
      float
      footer={
        <Button
          label={t(
            editing
              ? 'people.saveChanges'
              : at + 1 < queue.length
                ? 'people.saveNext'
                : params.next
                  ? 'quickAdd.saveContinue'
                  : 'people.save',
          )}
          disabled={!name.trim() || (editing && !person)}
          loading={busy}
          onPress={save}
        />
      }
    >
      <View style={{ alignItems: 'center', marginTop: importing ? 4 : 24, marginBottom: 6 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(shown ? 'people.changePhoto' : 'people.addPhoto')}
          onPress={() => setChoosing(true)}
          style={({ pressed }) => sink(pressed)}
        >
          <PersonAvatar person={{ name, image: shown, avatar: person?.avatar }} size={94} />
          <View
            style={{
              position: 'absolute',
              right: -5,
              bottom: -3,
              borderWidth: 3,
              borderColor: colors.bg,
              borderRadius: 20,
            }}
          >
            <Token icon="camera" tint="mint" size={34} iconSize={17} round />
          </View>
        </Pressable>
        {importing ? (
          <AppText variant="small" center style={{ marginTop: 10 }}>
            {t(at + 1 < queue.length ? 'people.reviewEach' : 'people.fromPhone')}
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
      {params.next && at + 1 >= queue.length ? (
        <Notice
          icon="ledger"
          text={t(params.next === 'lend' ? 'quickAdd.nextLend' : 'quickAdd.nextBorrow')}
        />
      ) : null}

      <BottomSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        title={t(shown ? 'people.changePhoto' : 'people.addPhoto')}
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
