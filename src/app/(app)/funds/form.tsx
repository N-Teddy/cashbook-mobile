import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api, type Fund, type FundType } from '@/api';
import { FundArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  BottomSheet,
  Button,
  ListRow,
  Notice,
  SelectField,
  TextField,
  Toggle,
} from '@/components/ui';
import { TINTS, useStepBack } from '@/features/accounts';
import { IconChoice, Swatch } from '@/features/accounts/ui';
import { FUND_ICONS, FUND_TYPES, goalOf, lookOf, useFund, useFunds } from '@/features/funds';
import { TargetForm } from '@/features/funds/target';
import { FundMark, Preview } from '@/features/funds/ui';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { radius, useTheme } from '@/theme';

/** New fund, or Edit fund with ?id= (design fType / fNew / fEdit / fStyle / fTarget). */
export default function FundForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return id ? <EditLoader id={id} /> : <Editor />;
}

function EditLoader({ id }: { id: string }) {
  const { fund } = useFund(id);
  return fund ? <Editor fund={fund} /> : null;
}

const ART = {
  personal: 'personal',
  restricted: 'restricted',
  project: 'project',
  travel: 'travel',
  business: 'business',
  custom: 'custom',
} as const;

function Editor({ fund }: { fund?: Fund }) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const { funds } = useFunds();
  const { submit, busy, fieldError } = useSubmit();
  const [step, setStep] = useState<'type' | 'edit' | 'target'>(fund ? 'edit' : 'type');
  const [type, setType] = useState<FundType>(fund?.type ?? 'personal');
  const [typed, setTyped] = useState(!!fund);
  const [name, setName] = useState(fund?.name ?? '');
  const [notes, setNotes] = useState(fund?.notes ?? '');
  const [color, setColor] = useState(fund?.color ?? null);
  const [icon, setIcon] = useState(fund?.icon ?? null);
  const [goal, setGoal] = useState(fund ? goalOf(fund) : 0);
  const [goalDate, setGoalDate] = useState(fund?.goalDate ?? null);
  const [makeDefault, setMakeDefault] = useState(false);
  const [styling, setStyling] = useState(false);
  const [unnamed, setUnnamed] = useState(false);

  const currency = profile?.currency ?? '';
  const first = !fund && funds?.length === 0;
  const draft = { type, icon, color, name: name.trim() || t('funds.appearance') };
  const look = lookOf(draft);
  const toEdit = useCallback(() => setStep('edit'), []);
  const toType = useCallback(() => setStep('type'), []);
  // Back walks the steps: target and a type change return to the form, a new fund's form to its type.
  useStepBack(step === 'target' || (step === 'type' && typed), toEdit);
  useStepBack(step === 'edit' && !fund, toType);

  if (step === 'type')
    return (
      <Desk title={t('funds.typeTitle')} onBack={typed ? toEdit : () => router.back()}>
        <AppText style={{ marginBottom: 14 }}>{t('funds.typeLead')}</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 13 }}>
          {FUND_TYPES.map((k) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              onPress={() => {
                setType(k);
                setTyped(true);
                setStep('edit');
              }}
              style={({ pressed }) => ({
                width: '47.8%',
                alignItems: 'center',
                gap: 7,
                backgroundColor: pressed ? colors.pressedBg : colors.paper,
                borderWidth: 1,
                borderColor: pressed ? colors.credit : colors.line,
                borderRadius: 22,
                paddingVertical: 14,
                paddingHorizontal: 9,
              })}
            >
              <FundArt name={ART[k]} size={82} />
              <AppText variant="bodyStrong" center>
                {t(`funds.types.${k}`)}
              </AppText>
              <AppText variant="small" center style={{ minHeight: 38 }}>
                {t(`funds.typeHints.${k}`)}
              </AppText>
            </Pressable>
          ))}
        </View>
      </Desk>
    );

  if (step === 'target')
    return (
      <TargetForm
        fund={draft}
        goal={goal}
        date={goalDate}
        currency={currency}
        onBack={toEdit}
        onSave={(v, d) => {
          setGoal(v);
          setGoalDate(d);
          setStep('edit');
        }}
        onRemove={
          goal
            ? () => {
                setGoal(0);
                setGoalDate(null);
                setStep('edit');
              }
            : undefined
        }
      />
    );

  const save = async () => {
    if (!name.trim()) return setUnnamed(true);
    const common = {
      name: name.trim(),
      type,
      notes: notes.trim(),
      ...(icon ? { icon } : {}),
      ...(color ? { color } : {}),
      ...(makeDefault ? { isDefault: true } : {}),
    };
    if (fund) {
      const r = await submit(
        () =>
          api.patch('/funds/{id}', {
            params: { id: fund.id },
            // null removes a target that was set before.
            body: { ...common, goalAmount: goal || null, goalDate: goal ? goalDate : null },
          }),
        { inline: ['ERR_VALIDATION'] },
      );
      if (r.ok) router.back();
      return;
    }
    const r = await submit(
      () =>
        api.post('/funds', {
          body: {
            ...common,
            ...(goal ? { goalAmount: goal, ...(goalDate ? { goalDate } : {}) } : {}),
          },
        }),
      { inline: ['ERR_VALIDATION'], quiet: true },
    );
    // The fund exists from here; its starting money is the next, optional step.
    if (r.ok) router.replace({ pathname: '/funds/start', params: { id: r.data.id } });
  };

  return (
    <Desk
      title={t(fund ? 'funds.editTitle' : 'funds.newTitle')}
      onBack={fund ? () => router.back() : toType}
      footer={
        <Button
          label={t(fund ? 'accounts.save' : 'common.continue')}
          loading={busy}
          onPress={save}
        />
      }
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('funds.appearance')}
        onPress={() => setStyling(true)}
        style={({ pressed }) => ({
          marginTop: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 13,
          padding: 12,
          borderRadius: radius.row,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <FundMark fund={draft} size={46} />
        <View style={{ flex: 1 }}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {draft.name}
          </AppText>
          <AppText variant="small">{t('funds.appearanceHint')}</AppText>
        </View>
        <Icon name="palette" color={colors.muted} size={21} />
      </Pressable>
      <TextField
        label={t('funds.name')}
        value={name}
        onChangeText={(v) => {
          setName(v);
          setUnnamed(false);
        }}
        placeholder={t('funds.namePlaceholder')}
        maxLength={70}
        error={fieldError('name')}
      />
      <SelectField
        label={t('funds.type')}
        value={t(`funds.types.${type}`)}
        leading={<FundArt name={type === 'shared' ? 'custom' : ART[type]} size={35} />}
        onPress={type === 'shared' ? undefined : toType}
      />
      <TextField
        label={t('accounts.optional', { label: t('accounts.notes') })}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('funds.notesPlaceholder')}
        maxLength={500}
        multiline
        error={fieldError('notes')}
      />
      <SelectField
        label={t('accounts.optional', { label: t('funds.target') })}
        value={goal ? formatMoney(goal, currency, lang) : t('funds.setTarget')}
        suffix={goal && goalDate ? formatDate(goalDate, lang, 'medium') : undefined}
        leading={<Icon name="grow" color={colors.ink} size={21} />}
        onPress={() => setStep('target')}
      />
      <View style={{ marginTop: 22 }}>
        {first ? (
          <Notice text={t('funds.firstDefault')} />
        ) : fund?.isDefault ? null : (
          <ListRow
            title={t('accounts.makeDefault')}
            subtitle={t('funds.defaultHint')}
            trailing={
              <Toggle
                label={t('accounts.makeDefault')}
                value={makeDefault}
                onChange={setMakeDefault}
              />
            }
            onPress={() => setMakeDefault(!makeDefault)}
          />
        )}
      </View>
      {unnamed ? (
        <View style={{ marginTop: 12 }}>
          <Notice kind="error" icon="warn" text={t('funds.errors.name')} />
        </View>
      ) : null}

      <BottomSheet
        visible={styling}
        onClose={() => setStyling(false)}
        title={t('funds.appearanceTitle')}
      >
        <Preview fund={draft} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
          {TINTS.map((tint) => (
            <Swatch key={tint} tint={tint} on={look.tint === tint} onPress={() => setColor(tint)} />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
          {FUND_ICONS.map((n) => (
            <IconChoice
              key={n}
              name={n}
              tint={look.tint}
              on={look.icon === n}
              onPress={() => setIcon(n)}
            />
          ))}
        </View>
        <View style={{ marginTop: 24 }}>
          <Button label={t('common.done')} onPress={() => setStyling(false)} />
        </View>
      </BottomSheet>
    </Desk>
  );
}
