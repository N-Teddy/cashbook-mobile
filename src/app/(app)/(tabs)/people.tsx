import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Person } from '@/api';
import { Icon } from '@/components/icon';
import { AppText, Button, EmptyState } from '@/components/ui';
import { Chips, Fab } from '@/features/accounts/ui';
import { useHomePrefs } from '@/features/home';
import { Panel, RoundButton } from '@/features/home/ui';
import { FILTERS, type Filter, matchesPerson, usePeople } from '@/features/people';
import { AddPersonSheets, type AddStep } from '@/features/people/add';
import { FacesArt, FILTER_KEY, PersonRow, Totals } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

/** People (design people / pNew / pClear / pEmpty, with pSource / pAccess). */
export default function People() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden } = useHomePrefs();
  const { people, failed, reload } = usePeople();
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState<AddStep | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const currency = profile?.currency ?? '';

  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };
  const open = (p: Person) => router.push({ pathname: '/people/[id]', params: { id: p.id } });
  const owing = people?.some((p) => p.netBalance) ?? false;
  const used = people?.some((p) => p.transactionCount) ?? false;
  const shown = people?.filter((p) => matchesPerson(p, '', filter)) ?? [];
  const money = (v: number) => formatMoney(v, currency, lang, { hidden });

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 11,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 14,
        }}
      >
        <AppText
          variant="title"
          accessibilityRole="header"
          style={{ fontSize: 29, letterSpacing: -1.3, flex: 1 }}
        >
          {t('people.title')}
        </AppText>
        <RoundButton
          icon="archive"
          label={t('people.archived')}
          onPress={() => router.push('/people/archived')}
        />
        {people?.length ? (
          <RoundButton
            icon="search"
            label={t('common.search')}
            onPress={() => router.push('/people/search')}
          />
        ) : null}
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 170 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!people && !failed && <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />}
        {!people && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        )}
        {people && !people.length && (
          <View style={{ alignItems: 'center', paddingTop: 70, paddingHorizontal: 17 }}>
            <FacesArt />
            <AppText
              variant="title"
              center
              style={{ fontSize: 25, letterSpacing: -1 }}
              accessibilityRole="header"
            >
              {t('people.emptyTitle')}
            </AppText>
            <AppText center style={{ fontSize: 15, marginTop: 14, marginBottom: 30 }}>
              {t('people.emptyText')}
            </AppText>
            <View style={{ alignSelf: 'stretch', gap: 10 }}>
              <Button
                label={t('people.fromContacts')}
                icon="address"
                onPress={() => setAdding('access')}
              />
              <Button
                kind="link"
                label={t('people.addManually')}
                onPress={() => router.push('/people/form')}
              />
            </View>
          </View>
        )}
        {people?.length ? (
          <>
            {!used ? (
              <AppText style={{ fontSize: 15, marginTop: 0, marginBottom: 18 }}>
                {t('people.firstEntry')}
              </AppText>
            ) : !owing ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 14,
                  marginBottom: 17,
                  borderRadius: 19,
                  backgroundColor: '#e2f1e2',
                }}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 21,
                    backgroundColor: '#21694c',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon name="check" color="#ffffff" size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" style={{ color: '#184c3c' }}>
                    {t('people.allSettled')}
                  </AppText>
                  <AppText variant="small" style={{ color: '#375f4b', marginTop: 3 }}>
                    {t('people.noOutstanding')}
                  </AppText>
                </View>
              </View>
            ) : (
              <>
                <Totals people={people} money={money} onPress={setFilter} />
                <View style={{ marginTop: 18, marginBottom: 15 }}>
                  <Chips
                    spread
                    items={FILTERS}
                    value={filter}
                    label={(k) => t(FILTER_KEY[k])}
                    onChange={setFilter}
                  />
                </View>
              </>
            )}
            {shown.length ? (
              <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
                {shown.map((p, i) => (
                  <PersonRow
                    key={p.id}
                    first={i === 0}
                    person={p}
                    currency={currency}
                    hidden={hidden}
                    onPress={() => open(p)}
                  />
                ))}
              </Panel>
            ) : (
              <EmptyState
                icon="search"
                title={t('people.noMatches')}
                action={
                  <Button
                    kind="link"
                    label={t('people.clearFilters')}
                    onPress={() => setFilter('all')}
                  />
                }
              />
            )}
          </>
        ) : null}
      </ScrollView>
      {people?.length ? (
        <Fab icon="addFriend" label={t('people.add')} onPress={() => setAdding('source')} />
      ) : null}
      <AddPersonSheets step={adding} onStep={setAdding} />
    </View>
  );
}
