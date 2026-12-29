import { getLocales } from 'expo-localization';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { WreathArt } from '@/art';
import { Icon } from '@/components/icon';
import {
  AppText,
  Button,
  Heading,
  PickerSheet,
  Screen,
  SelectField,
  sink,
  TextField,
  TopBar,
} from '@/components/ui';
import { loadCountries, loadCurrencies, updateDraft, useDraft, useLoad } from '@/features/profiles';
import { Flag, Steps } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { pickPhoto } from '@/lib/device';
import { useTheme } from '@/theme';

const FALLBACK_COUNTRY = 'CM';

/** Setup step 1 (design "profile"): photo, name, country and currency. */
export default function CreateProfile() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const draft = useDraft();
  const { data: countries } = useLoad(loadCountries);
  const { data: currencies } = useLoad(loadCurrencies);
  const [picking, setPicking] = useState(false);

  // First visit: the name defaults to "Personal" and the country to the phone's region.
  useEffect(() => {
    if (draft.country || !countries) return;
    const region = getLocales()[0]?.regionCode;
    const country =
      countries.find((c) => c.code === region) ??
      countries.find((c) => c.code === FALLBACK_COUNTRY) ??
      countries[0];
    if (country)
      updateDraft({
        country,
        currency: country.defaultCurrency,
        name: draft.name || t('setup.profileNameDefault'),
      });
  }, [countries, draft.country, draft.name, t]);

  const currencyName = (code: string) => currencies?.find((c) => c.code === code)?.name ?? code;
  const choices = draft.country?.allowedCurrencies ?? [];

  const photo = async () => {
    const picked = await pickPhoto('library', { square: true });
    if (picked) updateDraft({ photo: picked });
  };

  return (
    <Screen
      footer={
        <Button
          label={t('common.continue')}
          icon="arrow"
          iconAfter
          disabled={!draft.name.trim() || !draft.country}
          onPress={() => router.push('/security')}
        />
      }
    >
      <TopBar back right={<Steps n={1} />} />
      <Heading title={t('setup.profileTitle')} lead={t('setup.profileLead')} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(draft.photo ? 'setup.changePhoto' : 'setup.addPhoto')}
        onPress={photo}
        style={({ pressed }) => ({
          alignSelf: 'center',
          alignItems: 'center',
          gap: 9,
          marginTop: 21,
          ...sink(pressed),
        })}
      >
        <WreathArt />
        <View>
          {draft.photo ? (
            <Image
              source={{ uri: draft.photo.uri }}
              style={{ width: 86, height: 86, borderRadius: 43 }}
            />
          ) : (
            <View
              style={{
                width: 86,
                height: 86,
                borderRadius: 43,
                backgroundColor: colors.tile.bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="user" color={colors.tile.fg} size={37} />
            </View>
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
          {t(draft.photo ? 'setup.changePhoto' : 'setup.addPhoto')}
        </AppText>
      </Pressable>
      <TextField
        label={t('setup.profileName')}
        value={draft.name}
        onChangeText={(name) => updateDraft({ name })}
        maxLength={60}
        autoCapitalize="words"
      />
      <SelectField
        label={t('setup.country')}
        value={draft.country?.name ?? '…'}
        leading={draft.country ? <Flag emoji={draft.country.flagEmoji} /> : undefined}
        onPress={() => router.push('/country')}
      />
      <SelectField
        label={t('setup.currency')}
        value={draft.currency ? currencyName(draft.currency) : '…'}
        suffix={draft.currency}
        onPress={choices.length > 1 ? () => setPicking(true) : undefined}
      />
      <AppText variant="small" style={{ marginTop: 9 }}>
        {t('setup.currencyHint')}
      </AppText>
      <PickerSheet
        visible={picking}
        onClose={() => setPicking(false)}
        title={t('setup.chooseCurrency')}
        items={choices}
        keyOf={(c) => c}
        labelOf={currencyName}
        subtitleOf={(c) => c}
        selected={draft.currency}
        onPick={(currency) => {
          updateDraft({ currency });
          setPicking(false);
        }}
      />
    </Screen>
  );
}
