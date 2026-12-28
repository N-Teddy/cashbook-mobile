import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type LabelShare, type Profile } from '@/api';
import { StageArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  Button,
  EmptyState,
  ListOutline,
  Notice,
  rowTint,
  Screen,
  Title,
} from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import { Desk } from '@/features/home/desk';
import { Panel, Token } from '@/features/home/ui';
import { colorOf, kindOf, pathOf, useLabels } from '@/features/labels';
import { LabelMark } from '@/features/labels/ui';
import { fetchProfiles, knownPinLength, useLoad } from '@/features/profiles';
import { DashedLine, PinScreen, Ring } from '@/features/profiles/ui';
import { errorCode, report, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { recallPin } from '@/lib/device';
import { formatDate } from '@/lib/format';
import { getSession } from '@/session';
import { useTheme } from '@/theme';

type Step = 'choose' | 'review' | 'verify' | 'done';
const WRONG = ['ERR_PROFILE_PIN_INCORRECT', 'ERR_PROFILE_PIN_ATTEMPTS_EXCEEDED'];

/**
 * Copy a category or tag into other profiles (design organize.js copyView()): choose, review,
 * unlock each protected profile, done. `view=history` lists the copies made so far.
 */
export default function CopyLabel() {
  const params = useLocalSearchParams<{ slug: string; kind?: string; view?: string }>();
  const kind = kindOf(params.kind);
  const slug = params.slug;
  const log = params.view === 'history';
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { items } = useLabels(kind);
  const { data: profiles } = useLoad(fetchProfiles);
  const { submit, busy } = useSubmit();
  const [shares, setShares] = useState<LabelShare[]>();
  const [chosen, setChosen] = useState<string[]>([]);
  const [step, setStep] = useState<Step>('choose');
  // Protected profiles still to unlock before the copy is made.
  const [locked, setLocked] = useState<Profile[]>([]);
  const [pin, setPin] = useState('');
  const [length, setLength] = useState(4);
  const [wrong, setWrong] = useState(false);
  const toChoose = useCallback(() => setStep('choose'), []);
  useStepBack(step === 'review' || step === 'verify', toChoose);

  useEffect(() => {
    api
      .get(`${pathOf(kind)}/{slug}/shares`, { params: { slug } })
      .then((r) => setShares(r.data))
      .catch(report);
  }, [kind, slug]);

  const item = items?.find((x) => x.slug === slug);
  const source = profiles?.find((p) => p.id === getSession().profileId);
  const title = t(
    log ? 'labels.copyHistory' : step === 'review' ? 'labels.copyFlow.review' : 'labels.copy',
  );
  if (!item || !profiles || !shares)
    return (
      <Desk title={title} onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );

  const others = profiles.filter((p) => p.id !== source?.id);
  const copied = (p: Profile) => shares.find((s) => s.targetProfileId === p.id);
  const targets = others.filter((p) => chosen.includes(p.id));
  const count = (one: 'copyOne' | 'copiedOne', many: 'copyMany' | 'copiedMany') =>
    t(`labels.copyFlow.${targets.length === 1 ? one : many}`, { n: targets.length });

  const copy = async () => {
    const r = await submit(
      () =>
        api.post(`${pathOf(kind)}/{slug}/share`, {
          params: { slug },
          body: { targetProfileIds: chosen },
        }),
      { quiet: true },
    );
    if (r.ok) setStep('done');
    else setStep('review');
  };
  const unlock = (queue: Profile[]) => {
    setLocked(queue);
    setPin('');
    setWrong(false);
    if (!queue.length) return copy();
    setLength(knownPinLength(queue[0].id) ?? 4);
    setStep('verify');
  };
  const tryPin = async (value: string) => {
    const r = await submit(
      () =>
        api.post('/profiles/{id}/verify-pin', {
          params: { id: locked[0].id },
          body: { pin: value },
        }),
      { inline: WRONG, quiet: true },
    );
    if (r.ok && r.data.valid) return unlock(locked.slice(1));
    setPin('');
    if (!r.ok && !WRONG.includes(errorCode(r.error) ?? '')) return;
    setWrong(true);
  };

  if (step === 'verify' && locked[0]) {
    const target = locked[0];
    return (
      <PinScreen
        back={toChoose}
        top={
          <View style={{ marginBottom: 20 }}>
            <Token icon="bag" tint="gold" size={68} iconSize={31} />
          </View>
        }
        title={t('labels.copyFlow.unlock', { name: target.name })}
        lead={t('labels.copyFlow.verifyText', { name: item.name })}
        value={pin}
        length={length}
        error={wrong}
        onChange={(v) => {
          if (busy) return;
          setWrong(false);
          setPin(v);
          if (v.length === length) tryPin(v);
        }}
        onBiometric={
          target.isBiometricEnabled
            ? async () => {
                const saved = await recallPin(target.id);
                if (saved) tryPin(saved);
              }
            : undefined
        }
        below={
          wrong ? (
            <AppText variant="small" tone="warn" accessibilityRole="alert">
              {t('profiles.incorrectPin')}
            </AppText>
          ) : knownPinLength(target.id) ? null : (
            <Button
              kind="link"
              label={t(length === 4 ? 'setup.use6' : 'setup.use4')}
              onPress={() => {
                setLength(length === 4 ? 6 : 4);
                setPin('');
              }}
            />
          )
        }
        footer={<Button kind="link" label={t('common.cancel')} onPress={toChoose} />}
      />
    );
  }

  const row = (
    p: Profile,
    i: number,
    info: string,
    tick: 'box' | 'check',
    onPress?: () => void,
  ) => {
    const picked = chosen.includes(p.id);
    return (
      <Pressable
        key={p.id}
        accessibilityRole={onPress ? 'checkbox' : undefined}
        accessibilityState={onPress ? { checked: picked } : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          minHeight: 67,
          paddingVertical: 10,
          ...rowTint(pressed),
        })}
      >
        {i ? <DashedLine color={colors.line} /> : null}
        <Token
          icon={p.isLockEnabled ? 'bag' : 'user'}
          tint={p.isLockEnabled ? 'gold' : 'sky'}
          size={42}
          round
        />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <AppText
              variant="bodyStrong"
              numberOfLines={1}
              style={{ fontSize: 14.5, flexShrink: 1 }}
            >
              {p.name}
            </AppText>
            {p.isLockEnabled ? <Icon name="lock" color={colors.muted} size={13} /> : null}
          </View>
          <AppText variant="small" style={{ fontSize: 12.5, marginTop: 2 }}>
            {info}
          </AppText>
        </View>
        {tick === 'check' ? (
          <Icon name="check" color={colors.credit} size={18} />
        ) : (
          <View
            style={{
              width: 23,
              height: 23,
              borderRadius: 12,
              borderWidth: picked ? 0 : 1.5,
              borderColor: colors.line,
              backgroundColor: picked ? colors.green : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {picked ? <Icon name="check" color={colors.onGreen} size={14} /> : null}
          </View>
        )}
      </Pressable>
    );
  };
  const box = (rows: React.ReactNode[]) => (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>{rows}</Panel>
  );

  if (step === 'done')
    return (
      <Screen
        footer={
          <View style={{ gap: 6 }}>
            <Button label={t('common.done')} onPress={() => router.back()} />
            <Button
              kind="link"
              label={t('labels.copyFlow.viewHistory')}
              onPress={() =>
                router.replace({
                  pathname: '/labels/copy',
                  params: { slug, kind, view: 'history' },
                })
              }
            />
          </View>
        }
      >
        <View style={{ marginTop: 52, marginBottom: 10 }}>
          <StageArt size={86} glyph="check">
            <LabelMark item={item} size={86} iconSize={36} />
          </StageArt>
        </View>
        <Title center text={count('copiedOne', 'copiedMany')} />
        <AppText center style={{ marginTop: 12, marginHorizontal: 16, marginBottom: 32 }}>
          {t('labels.copyFlow.copiedText', { name: item.name })}
        </AppText>
        {box(targets.map((p, i) => row(p, i, t('labels.copyFlow.created'), 'check')))}
      </Screen>
    );

  const intro = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 17,
        marginTop: 16,
        padding: 15,
        paddingLeft: 19,
        borderRadius: 20,
        backgroundColor: colors.paper,
      }}
    >
      <Ring color={`${colorOf(item)}73`}>
        <LabelMark item={item} size={41} />
      </Ring>
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{item.name}</AppText>
        <AppText variant="small" style={{ marginTop: 3 }}>
          {t('labels.copyFlow.from', { name: source?.name ?? '' })}
        </AppText>
      </View>
    </View>
  );
  const lead = (text: string) => (
    <AppText style={{ marginTop: 21, marginBottom: 14 }}>{text}</AppText>
  );

  if (log) {
    const done = others.filter(copied);
    return (
      <Desk title={title} onBack={() => router.back()}>
        {intro}
        {lead(t('labels.copyFlow.historyLead'))}
        {done.length ? (
          box(
            done.map((p, i) =>
              row(
                p,
                i,
                t('labels.copyFlow.copiedOn', {
                  date: formatDate(copied(p)?.createdAt ?? '', lang, 'medium'),
                }),
                'check',
              ),
            ),
          )
        ) : (
          <EmptyState art="crate" title={t('labels.copyFlow.noneTitle')} />
        )}
      </Desk>
    );
  }

  if (step === 'review')
    return (
      <Desk
        title={title}
        onBack={toChoose}
        footer={
          <Button
            label={count('copyOne', 'copyMany')}
            loading={busy}
            onPress={() => unlock(targets.filter((p) => p.isLockEnabled))}
          />
        }
      >
        {intro}
        {lead(t('labels.copyFlow.reviewLead'))}
        {box(
          targets.map((p, i) =>
            row(
              p,
              i,
              t(p.isLockEnabled ? 'labels.copyFlow.locked' : 'labels.copyFlow.noLock'),
              'check',
            ),
          ),
        )}
        <Notice icon="repeatCopy" text={t('labels.copyFlow.noRevoke')} />
      </Desk>
    );

  return (
    <Desk
      title={title}
      onBack={() => router.back()}
      footer={
        others.length ? (
          <Button
            label={t('labels.copyFlow.continue', { n: chosen.length })}
            disabled={!chosen.length}
            onPress={() => setStep('review')}
          />
        ) : undefined
      }
    >
      {intro}
      {others.length ? (
        <>
          {lead(t(`labels.${kind}.copyLead`))}
          {box(
            others.map((p, i) =>
              copied(p)
                ? row(p, i, t('labels.copyFlow.previously'), 'check')
                : row(
                    p,
                    i,
                    t(p.isLockEnabled ? 'labels.copyFlow.locked' : 'labels.copyFlow.noLock'),
                    'box',
                    () =>
                      setChosen(
                        chosen.includes(p.id)
                          ? chosen.filter((x) => x !== p.id)
                          : [...chosen, p.id],
                      ),
                  ),
            ),
          )}
          <Notice icon="repeatCopy" text={t('labels.copyFlow.independent')} />
        </>
      ) : (
        <EmptyState
          art="user"
          title={t('labels.copyFlow.noProfilesTitle')}
          text={t('labels.copyFlow.noProfilesText')}
        />
      )}
    </Desk>
  );
}
