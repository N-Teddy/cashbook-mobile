import { useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { api, type Tag } from '@/api';
import type { IconName } from '@/components/icon';
import { AppText, BottomSheet, Button, TextField } from '@/components/ui';
import { SheetToken } from '@/features/people/ui';
import { Ring } from '@/features/profiles/ui';
import { errorCode, report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import {
  COLORS,
  findDuplicate,
  isHex,
  type Kind,
  type Label,
  revive,
  spectrumColor,
  spectrumSpot,
  statusOf,
  uses,
} from './index';
import { Mark, Palette, TagChip } from './ui';

/** What the label will look like while it is being edited (design .oPreview). */
export function Preview({
  kind,
  name,
  icon,
  color,
}: {
  kind: Kind;
  name: string;
  icon?: IconName;
  color: string;
}) {
  const { t } = useI18n();
  const shown = name.trim() || t(`labels.${kind}.name`);
  if (kind === 'tag')
    return (
      <View style={{ alignItems: 'center', paddingTop: 4, paddingBottom: 10 }}>
        <TagChip tag={{ slug: '', color }} name={shown} size="large" />
      </View>
    );
  return (
    <View style={{ alignItems: 'center', paddingTop: 16, paddingBottom: 9 }}>
      <Ring color={`${color}73`} gap={5}>
        <Mark icon={icon ?? 'grid'} color={color} size={79} iconSize={36} />
      </Ring>
      <AppText variant="heading" center style={{ fontSize: 22, marginTop: 18 }}>
        {shown}
      </AppText>
    </View>
  );
}

const RAINBOW = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ at: i / 6, color: spectrumColor(i / 6, 0.5) }));
const SPECTRUM = 156;

/** Every hue, light to dark, under the finger (design .oSpectrum, a browser colour field there). */
function Spectrum({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const { t } = useI18n();
  const [width, setWidth] = useState(0);
  const pick = (e: { x: number; y: number }) => {
    if (!width) return;
    // Short of the right edge, where the first hue comes back and would throw the knob to the left.
    const x = Math.min(0.99, Math.max(0, e.x / width));
    onChange(spectrumColor(x, Math.min(1, Math.max(0, e.y / SPECTRUM))));
  };
  // Takes the touch at once, so that the sheet neither scrolls nor closes under the finger.
  const pan = Gesture.Pan().minDistance(0).runOnJS(true).onBegin(pick).onUpdate(pick);
  const spot = spectrumSpot(value);
  return (
    <GestureDetector gesture={pan}>
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessibilityLabel={t('labels.pickColour')}
        style={{ height: SPECTRUM, marginTop: 18, marginBottom: 14 }}
      >
        <View style={{ flex: 1, borderRadius: 16, overflow: 'hidden' }}>
          <Svg width="100%" height={SPECTRUM}>
            <Defs>
              <LinearGradient id="hues" x1="0" y1="0" x2="1" y2="0">
                {RAINBOW.map((s) => (
                  <Stop key={s.at} offset={s.at} stopColor={s.color} />
                ))}
              </LinearGradient>
              <LinearGradient id="light" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={0.7} />
                <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
              </LinearGradient>
              <LinearGradient id="dark" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#000000" stopOpacity={0} />
                <Stop offset="1" stopColor="#000000" stopOpacity={0.7} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height={SPECTRUM} fill="url(#hues)" />
            <Rect width="100%" height={SPECTRUM / 2} fill="url(#light)" />
            <Rect y={SPECTRUM / 2} width="100%" height={SPECTRUM / 2} fill="url(#dark)" />
          </Svg>
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: spot.x * width - 14,
            top: spot.y * SPECTRUM - 14,
            width: 28,
            height: 28,
            borderRadius: 14,
            borderWidth: 3,
            borderColor: '#ffffff',
            backgroundColor: value,
            boxShadow: '0 2px 6px #13372659',
          }}
        />
      </View>
    </GestureDetector>
  );
}

/** All twelve colours, one tap each, then any other one (design "Choose a colour" and "Custom colour"). */
export function ColorChoice({
  preview,
  value,
  onUse,
  onCancel,
}: {
  preview: (color: string) => React.ReactNode;
  value: string;
  onUse: (color: string) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [custom, setCustom] = useState(false);
  const [hex, setHex] = useState(value);
  const ok = isHex(hex);
  const heading = (
    <AppText variant="heading" center accessibilityRole="header" style={{ marginBottom: 12 }}>
      {t(custom ? 'labels.customColour' : 'labels.chooseColour')}
    </AppText>
  );
  if (!custom)
    return (
      <>
        {heading}
        {preview(value)}
        <View style={{ marginTop: 6 }}>
          <Palette full value={value} onChange={onUse} />
        </View>
        <View style={{ gap: 6, marginTop: 8 }}>
          <Button
            kind="secondary"
            icon="palette"
            label={t('labels.customColour')}
            onPress={() => setCustom(true)}
          />
          <Button kind="link" label={t('common.cancel')} onPress={onCancel} />
        </View>
      </>
    );
  return (
    <>
      {heading}
      {preview(ok ? hex : value)}
      <Spectrum value={ok ? hex : value} onChange={setHex} />
      <TextField
        label={t('labels.hex')}
        value={hex}
        onChangeText={(v) => setHex(v.trim())}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={7}
      />
      <View style={{ gap: 6, marginTop: 18 }}>
        <Button label={t('labels.useColour')} disabled={!ok} onPress={() => onUse(hex)} />
        <Button kind="link" label={t('common.cancel')} onPress={onCancel} />
      </View>
    </>
  );
}

/** A label with this name is already there: open it, or bring it back and use it (design duplicate()). */
export function DuplicateChoice({
  kind,
  match,
  inline,
  onUse,
  onBack,
}: {
  kind: Kind;
  match: Label;
  /** Opened from an entry: the existing label is used, not shown. */
  inline?: boolean;
  onUse: (label: Label) => void;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const status = statusOf(match);
  const title =
    status === 'archived'
      ? t('labels.duplicate.archived')
      : status === 'hidden'
        ? t('labels.duplicate.hidden')
        : t('labels.duplicate.exists');
  const action =
    status === 'archived'
      ? t('labels.duplicate.restoreUse')
      : status === 'hidden'
        ? t('labels.duplicate.showUse')
        : t(inline ? `labels.${kind}.useExisting` : `labels.${kind}.view`);
  const use = async () => {
    setBusy(true);
    try {
      onUse(await revive(kind, match));
    } catch (e) {
      report(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <SheetToken icon={status === 'archived' ? 'archive' : 'tag'} tint="gold" />
      <AppText variant="heading" center style={{ fontSize: 23, marginBottom: 12 }}>
        {title}
      </AppText>
      <AppText center style={{ marginBottom: 20 }}>
        {t(`labels.${kind}.duplicateText`, { name: match.name })}
      </AppText>
      <View style={{ gap: 6 }}>
        <Button label={action} loading={busy} onPress={use} />
        <Button kind="link" label={t('labels.duplicate.another')} onPress={onBack} />
      </View>
    </>
  );
}

/**
 * Create or rename a tag in a sheet (design tag "create" / "edit"): preview, name, colour.
 * Mount it only while it is open, so each opening starts from the tag given.
 */
export function TagEditor({
  tag,
  name: startName = '',
  tags,
  onClose,
  onSaved,
  onExisting,
}: {
  tag?: Tag;
  name?: string;
  tags: Tag[];
  onClose: () => void;
  onSaved: (tag: Tag) => void;
  /** The name belongs to another tag, now usable: show it. */
  onExisting: (tag: Tag) => void;
}) {
  const { t } = useI18n();
  const { submit, busy } = useSubmit();
  const [name, setName] = useState(tag?.name ?? startName);
  const [color, setColor] = useState(
    tag?.color && isHex(tag.color) ? tag.color : COLORS[tags.length % COLORS.length],
  );
  const [error, setError] = useState<string>();
  const [step, setStep] = useState<'form' | 'colors'>('form');
  const [match, setMatch] = useState<Tag>();
  const preview = (c: string) => <Preview kind="tag" name={name} color={c} />;

  const save = async () => {
    const clean = name.trim();
    if (!clean) return setError(t('labels.nameRequired'));
    const same = findDuplicate(tags, clean, tag?.slug);
    if (same) return setMatch(same);
    const body = { name: clean, color };
    const r = await submit(
      () =>
        tag
          ? api.patch('/tags/{slug}', { params: { slug: tag.slug }, body })
          : api.post('/tags', { body }),
      { inline: ['ERR_TAG_ALREADY_EXISTS'] },
    );
    if (r.ok) onSaved(r.data);
    else if (errorCode(r.error) === 'ERR_TAG_ALREADY_EXISTS')
      setError(t('labels.tag.duplicateText', { name: clean }));
  };

  return (
    <BottomSheet visible onClose={onClose}>
      {match ? (
        <DuplicateChoice
          kind="tag"
          match={match}
          onUse={(x) => onExisting(x as Tag)}
          onBack={() => setMatch(undefined)}
        />
      ) : step === 'colors' ? (
        <ColorChoice
          preview={preview}
          value={color}
          onUse={(c) => {
            setColor(c);
            setStep('form');
          }}
          onCancel={() => setStep('form')}
        />
      ) : (
        <>
          <AppText variant="heading" center style={{ marginBottom: 12 }}>
            {t(tag ? 'labels.tag.edit' : 'labels.tag.create')}
          </AppText>
          {preview(color)}
          <TextField
            label={t('labels.tag.name')}
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError(undefined);
            }}
            placeholder={t('labels.tag.namePlaceholder')}
            maxLength={100}
            error={error}
            autoFocus={!tag}
          />
          <AppText variant="label" style={{ marginTop: 18 }}>
            {t('labels.colour')}
          </AppText>
          <Palette
            value={color}
            onChange={setColor}
            onMore={() => setStep('colors')}
            moreLabel={t('labels.moreColours')}
          />
          {tag && uses(tag) > 0 ? (
            <AppText variant="small" style={{ marginBottom: 12 }}>
              {t('labels.changesNote')}
            </AppText>
          ) : null}
          <View style={{ gap: 6 }}>
            <Button
              label={t(tag ? 'tx.saveChanges' : 'labels.tag.create')}
              loading={busy}
              onPress={save}
            />
            <Button kind="link" label={t('common.cancel')} onPress={onClose} />
          </View>
        </>
      )}
    </BottomSheet>
  );
}
