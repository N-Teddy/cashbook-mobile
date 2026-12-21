import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import type { Country } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Heading, Screen, SearchField, TopBar } from '@/components/ui';
import { loadCountries, updateDraft, useDraft, useLoad } from '@/features/profiles';
import { Flag } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { fontFamily, useTheme } from '@/theme';

const normalize = (v: string) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

/** Country picker (design "country"): search by name or currency; picking one suggests its currency. */
export default function ChooseCountry() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { country: selected } = useDraft();
  const { data: countries } = useLoad(loadCountries);
  const [query, setQuery] = useState('');

  const term = normalize(query);
  const list = useMemo(
    () =>
      (countries ?? []).filter((c) =>
        term
          ? normalize(c.name).includes(term) ||
            c.defaultCurrency.toLowerCase().startsWith(term) ||
            c.code.toLowerCase() === term
          : c.code !== selected?.code,
      ),
    [countries, term, selected],
  );

  const pick = (country: Country) => {
    updateDraft({ country, currency: country.defaultCurrency });
    router.back();
  };

  const option = (c: Country, i = 0) => {
    const active = c.code === selected?.code;
    return (
      <Pressable
        key={c.code}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => pick(c)}
        style={({ pressed }) => ({
          minHeight: 59,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: 10,
          paddingHorizontal: 15,
          backgroundColor: active ? colors.notice.bg : pressed ? colors.pressedBg : 'transparent',
          borderColor: active ? colors.pressedBorder : colors.line,
          ...(active ? { borderWidth: 1, borderRadius: 17 } : { borderTopWidth: i ? 1 : 0 }),
        })}
      >
        <Flag emoji={c.flagEmoji} />
        <AppText variant="bodyStrong" style={{ flex: 1, fontFamily: fontFamily(600) }}>
          {c.name}
        </AppText>
        <AppText variant="small" style={{ fontFamily: fontFamily(600) }}>
          {c.defaultCurrency}
        </AppText>
        {active && (
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: colors.green,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="check" color={colors.onGreen} size={15} />
          </View>
        )}
      </Pressable>
    );
  };

  const section = (title: string) => (
    <AppText variant="label" tone="ink" style={{ marginTop: 20, marginBottom: 10 }}>
      {title}
    </AppText>
  );

  return (
    <Screen>
      <TopBar back />
      <Heading title={t('setup.countryTitle')} lead={t('setup.countryLead')} />
      <View style={{ marginTop: 23 }}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder={t('setup.searchCountries')}
          accessibilityLabel={t('setup.searchCountries')}
        />
      </View>
      {!countries && <ActivityIndicator color={colors.green} style={{ marginTop: 40 }} />}
      {countries && !term && selected && (
        <>
          {section(t('setup.selectedCountry'))}
          {option(selected)}
        </>
      )}
      {countries && list.length > 0 && (
        <>
          {section(t(term ? 'setup.searchResults' : 'setup.allCountries'))}
          <View
            style={{
              borderWidth: 1,
              borderColor: colors.line,
              borderRadius: 18,
              backgroundColor: colors.paper,
              overflow: 'hidden',
            }}
          >
            {list.map(option)}
          </View>
        </>
      )}
      {countries && list.length === 0 && (
        <AppText center style={{ marginVertical: 36, marginHorizontal: 15 }}>
          {t('setup.noCountries')}
        </AppText>
      )}
    </Screen>
  );
}
