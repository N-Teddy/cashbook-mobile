import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import type { Country } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Heading, Screen, SearchField, TopBar } from '@/components/ui';
import { loadCountries, updateDraft, useDraft, useLoad } from '@/features/profiles';
import { Steps } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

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

  const option = (c: Country) => {
    const active = c.code === selected?.code;
    return (
      <Pressable
        key={c.code}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => pick(c)}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 13,
          paddingVertical: 15,
          paddingHorizontal: 14,
          borderRadius: 15,
          backgroundColor: active || pressed ? colors.pressedBg : 'transparent',
        })}
      >
        <AppText style={{ fontSize: 22 }}>{c.flagEmoji}</AppText>
        <AppText variant="bodyStrong" style={{ flex: 1 }}>
          {c.name}
        </AppText>
        <AppText variant="label" tone="muted">
          {c.defaultCurrency}
        </AppText>
        {active && <Icon name="check" color={colors.credit} size={17} />}
      </Pressable>
    );
  };

  const section = (title: string) => (
    <AppText variant="label" tone="muted" style={{ marginTop: 22, marginBottom: 6 }}>
      {title}
    </AppText>
  );

  return (
    <Screen>
      <TopBar back right={<Steps n={1} />} />
      <Heading title={t('setup.countryTitle')} lead={t('setup.countryLead')} />
      <View style={{ marginTop: 20 }}>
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
          {list.map(option)}
        </>
      )}
      {countries && list.length === 0 && (
        <AppText style={{ marginTop: 26 }}>{t('setup.noCountries')}</AppText>
      )}
    </Screen>
  );
}
