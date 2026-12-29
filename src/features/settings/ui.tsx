import { Children, type ReactNode, useState } from 'react';
import { Pressable, View } from 'react-native';
import { api } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button, rowTint, Toggle } from '@/components/ui';
import type { Tint } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { knownPinLength } from '@/features/profiles';
import { DashedLine, PinScreen } from '@/features/profiles/ui';
import { errorCode, useSubmit } from '@/feedback';
import { useI18n } from '@/i18n';
import { feel } from '@/lib/haptics';
import { useTheme } from '@/theme';

/** Group title, with what the group applies to on the right (design .stLabel). */
export function SettingLabel({ title, hint }: { title: string; hint?: string }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 24,
        marginBottom: 9,
        marginHorizontal: 3,
      }}
    >
      <AppText variant="bodyStrong" accessibilityRole="header" style={{ fontSize: 15 }}>
        {title}
      </AppText>
      {hint ? (
        <AppText variant="small" numberOfLines={1} style={{ flexShrink: 1, fontSize: 12 }}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

/** White card of settings with a dashed line between them (design .toolCard). */
export function SettingCard({ children, top = 0 }: { children: ReactNode; top?: number }) {
  const { colors } = useTheme();
  return (
    <Panel style={{ borderRadius: 22, paddingVertical: 2, paddingHorizontal: 14, marginTop: top }}>
      {Children.toArray(children).map((row, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the rows of a card do not move
        <View key={i}>
          {i ? <DashedLine color={colors.line} /> : null}
          {row}
        </View>
      ))}
    </Panel>
  );
}

/**
 * One setting (design .toolRow): a tinted token, its name over a line of detail, then its current
 * value and an arrow, or a switch when `toggle` is given.
 */
export function SettingRow({
  icon,
  tint = 'stone',
  leading,
  title,
  text,
  value,
  toggle,
  tail,
  danger,
  onPress,
}: {
  icon?: IconName;
  tint?: Tint;
  /** Drawn in place of the token (a profile's face). */
  leading?: ReactNode;
  title: string;
  text?: string;
  value?: string;
  /** The row is a switch in this state; `onPress` flips it. */
  toggle?: boolean;
  /** In place of the arrow. */
  tail?: ReactNode;
  danger?: boolean;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const isSwitch = toggle !== undefined;
  return (
    <Pressable
      // A switch row is read once, by its switch.
      accessible={isSwitch ? false : undefined}
      accessibilityRole={onPress && !isSwitch ? 'button' : undefined}
      disabled={!onPress}
      onPress={
        isSwitch
          ? () => {
              feel('tap');
              onPress?.();
            }
          : onPress
      }
      style={({ pressed }) => ({
        minHeight: 60,
        paddingVertical: 9,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        ...rowTint(pressed),
      })}
    >
      {leading ?? (icon ? <Token icon={icon} tint={tint} round /> : null)}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" tone={danger ? 'debit' : 'ink'} style={{ fontSize: 15 }}>
          {title}
        </AppText>
        {text ? (
          <AppText variant="small" style={{ fontSize: 12, lineHeight: 17, marginTop: 1 }}>
            {text}
          </AppText>
        ) : null}
      </View>
      {isSwitch ? (
        <Toggle label={title} value={toggle} onChange={() => onPress?.()} />
      ) : (
        <>
          {value ? (
            <AppText
              variant="small"
              numberOfLines={1}
              style={{ maxWidth: '42%', fontSize: 13, fontWeight: '600' }}
            >
              {value}
            </AppText>
          ) : null}
          {tail === undefined ? (
            onPress ? (
              <Icon name="next" color={colors.muted} size={17} />
            ) : null
          ) : (
            tail
          )}
        </>
      )}
    </Pressable>
  );
}

const WRONG = 'ERR_PROFILE_PIN_INCORRECT';

/**
 * Ask for a profile's PIN and check it with the API before anything is changed. `onPin` gets the
 * PIN and the unlock token it earned, which a change to another profile must carry.
 */
export function AskPin({
  profileId,
  lead,
  onBack,
  onPin,
}: {
  profileId: string;
  lead: string;
  onBack: () => void;
  onPin: (pin: string, unlockToken?: string) => void;
}) {
  const { t } = useI18n();
  const { submit, busy } = useSubmit();
  const known = knownPinLength(profileId);
  const [length, setLength] = useState(known ?? 4);
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(false);

  const check = async (pin: string) => {
    const r = await submit(
      () => api.post('/profiles/{id}/verify-pin', { params: { id: profileId }, body: { pin } }),
      { inline: [WRONG], quiet: true },
    );
    if (r.ok) return onPin(pin, r.data.unlockToken);
    setValue('');
    if (errorCode(r.error) === WRONG) setWrong(true);
    else onBack(); // too many tries or no connection: the toast says which
  };

  return (
    <PinScreen
      back={onBack}
      title={t('settings.currentPin')}
      lead={lead}
      value={value}
      length={length}
      error={wrong}
      onChange={(v) => {
        if (busy) return;
        setWrong(false);
        setValue(v);
        if (v.length === length) check(v);
      }}
      below={
        wrong ? (
          <AppText variant="small" tone="warn" accessibilityRole="alert">
            {t('profiles.incorrectPin')}
          </AppText>
        ) : known ? null : (
          <Button
            kind="link"
            label={t(length === 4 ? 'setup.use6' : 'setup.use4')}
            onPress={() => {
              setLength(length === 4 ? 6 : 4);
              setValue('');
            }}
          />
        )
      }
      footer={<View />}
    />
  );
}
