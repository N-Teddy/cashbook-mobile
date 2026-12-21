import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Collection } from '@/api';
import type { Cover } from '@/art/collection';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ChoiceField,
  DateField,
  Notice,
  sink,
  TextField,
  Toggle,
} from '@/components/ui';
import {
  COLLECTION_COLORS,
  colorOf,
  coverOf,
  datesText,
  dayOf,
  FORM_STEPS,
  handBackCollection,
  useCollection,
  useFocusCollection,
} from '@/features/collections';
import { FocusFlow } from '@/features/collections/focus';
import { CollectionCover, CoverGrid } from '@/features/collections/ui';
import { Desk, FlowHead } from '@/features/home/desk';
import { Token } from '@/features/home/ui';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { type PickedPhoto, photoForm, pickPhoto } from '@/lib/device';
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
  const { t } = useI18n();
  const { collection } = useCollection(id);
  if (collection) return <Editor c={collection} />;
  return (
    <Desk title={t('collections.editTitle')} onBack={() => router.back()}>
      {null}
    </Desk>
  );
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
  const [range, setRange] = useState({ start, end });
  const [starting, setStarting] = useState(false);
  const { focus: current } = useFocusCollection();
  const [error, setError] = useState<'name' | 'dates'>();

  const shown = photo?.uri ?? image;
  const dates = datesText({ startDate: start || null, endDate: end || null }, lang, t);

  const save = async (until?: string) => {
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
      router.dismiss(2);
    } else if (c) router.back();
    else {
      router.dismissTo('/collections');
      router.push({
        pathname: '/collections/[id]',
        params: { id: r.data.id, notice: focus ? 'focus' : 'created' },
      });
    }
  };

  return (
    <Desk
      title={t(c ? 'collections.editTitle' : 'collections.new')}
      onBack={() => router.back()}
      heading={
        c ? undefined : (
          <FlowHead
            title={t('collections.newHead')}
            steps={FORM_STEPS.slice(0, focus ? 3 : 2)}
            n={starting ? 3 : 2}
            onBack={() => router.back()}
          />
        )
      }
      float
      footer={
        <Button
          label={t(
            c
              ? 'accounts.save'
              : inline
                ? 'collections.createSelect'
                : focus
                  ? 'common.continue'
                  : 'collections.create',
          )}
          loading={busy && !starting}
          onPress={() => {
            if (!name.trim()) return setError('name');
            if (focus && !c) setStarting(true);
            else save();
          }}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('collections.changeCover')}
        onPress={() => setSheet('cover')}
        style={({ pressed }) => ({ marginTop: c ? 6 : 0, ...sink(pressed) })}
      >
        <CollectionCover c={{ cover, image: null, photo: shown }} height={136} radius={22} />
        <View
          style={{
            position: 'absolute',
            right: 12,
            bottom: 11,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingVertical: 7,
            paddingHorizontal: 13,
            borderRadius: 16,
            backgroundColor: '#142d22cc',
          }}
        >
          <Icon name="camera" color="#ffffff" size={16} />
          <AppText style={{ fontSize: 12.5, fontWeight: '700', color: '#ffffff' }}>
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
        error={error === 'name' ? t('collections.errors.name') : fieldError('name')}
      />
      <TextField
        label={t('accounts.optional', { label: t('collections.description') })}
        value={note}
        onChangeText={setNote}
        placeholder={t('collections.descriptionPlaceholder')}
        maxLength={500}
        error={fieldError('description')}
      />
      <ChoiceField
        label={t('accounts.optional', { label: t('collections.dates') })}
        name={dates ?? t('collections.noDates')}
        leading={<Token icon="clock" tint="sky" size={34} iconSize={18} round />}
        onPress={() => {
          setRange({ start, end });
          setError(undefined);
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
              width: 47,
              height: 47,
              borderRadius: 24,
              borderWidth: 2,
              borderColor: color === hex ? hex : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 37,
                height: 37,
                borderRadius: 19,
                backgroundColor: hex,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {color === hex ? <Icon name="check" color="#ffffff" size={19} /> : null}
            </View>
          </Pressable>
        ))}
      </View>
      {!c && !inline ? (
        <Pressable
          accessible={false}
          onPress={() => setFocus(!focus)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            marginTop: 18,
            padding: 14,
            borderRadius: 18,
            backgroundColor: colors.paper,
          }}
        >
          <Icon name="focus" color={colors.ink} size={22} />
          <View style={{ flex: 1 }}>
            <AppText variant="bodyStrong" style={{ fontSize: 14 }}>
              {t('collections.focus.start')}
            </AppText>
            <AppText variant="small" style={{ fontSize: 12, marginTop: 1 }}>
              {t('collections.focus.toggleHint')}
            </AppText>
          </View>
          <Toggle label={t('collections.focus.start')} value={focus} onChange={setFocus} />
        </Pressable>
      ) : null}

      <BottomSheet
        visible={sheet === 'cover'}
        onClose={() => setSheet(null)}
        title={t('collections.chooseCover')}
      >
        <CoverGrid
          height={77}
          onPick={(k) => {
            setCover(k);
            setPhoto(undefined);
            setImage(null);
            setSheet(null);
          }}
        />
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
        <AppText center>{t('collections.datesLead')}</AppText>
        {(['start', 'end'] as const).map((side) => (
          <DateField
            key={side}
            label={t(side === 'start' ? 'collections.startDate' : 'collections.endDate')}
            title={t(side === 'start' ? 'collections.startDate' : 'collections.endDate')}
            value={range[side] || null}
            kind="any"
            optional
            onChange={(d) => {
              setRange({ ...range, [side]: d ?? '' });
              setError(undefined);
            }}
          />
        ))}
        {error === 'dates' ? (
          <Notice kind="error" icon="warn" text={t('collections.errors.dates')} />
        ) : null}
        <View style={{ marginTop: 16, gap: 4 }}>
          <Button
            label={t('collections.applyDates')}
            onPress={() => {
              if (range.start && range.end && range.end < range.start) return setError('dates');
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
      {starting ? (
        <FocusFlow
          c={{
            id: '',
            name: name.trim(),
            cover,
            image: shown,
            startDate: start || null,
            endDate: end || null,
          }}
          current={current}
          onClose={() => setStarting(false)}
          starting={busy}
          onStart={save}
        />
      ) : null}
    </Desk>
  );
}
