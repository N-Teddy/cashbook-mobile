import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icon';
import { AppText, BottomSheet, Button, EmptyState, ListRow, Title } from '@/components/ui';
import { onCard } from '@/features/accounts/hero';
import { MoneyTabs } from '@/features/accounts/ui';
import { FundHero, FundMark } from '@/features/funds/ui';
import { useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { PersonAvatar, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { isClosed, markOf, useSharedFunds } from './index';
import { SharedCard } from './ui';

type Status = 'all' | 'open' | 'closed';

/** The shared funds third of My money (design sfOverview / sfExpanded / sfEmpty / sfTools / sfFilter). */
export function SharedHome() {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { profile } = useActiveProfile();
  const { hidden } = useHomePrefs();
  const { funds, failed, reload } = useSharedFunds();
  const [refreshing, setRefreshing] = useState(false);
  const [tools, setTools] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const [status, setStatus] = useState<Status>('all');

  const currency = profile?.currency ?? '';
  const money = (v: number) => formatMoney(v, currency, lang);
  const open = funds?.filter((f) => !isClosed(f)) ?? [];
  const balance = open.reduce((s, f) => s + f.currentBalance, 0);
  const collected = open.reduce((s, f) => s + f.totalCollected, 0);
  const shown =
    funds?.filter((f) => status === 'all' || (status === 'closed') === isClosed(f)) ?? [];
  const create = () => router.push('/shared/form');
  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };
  const fromTools = (go: () => void) => {
    setTools(false);
    go();
  };
  const legend = (label: string, value: number) => (
    <View style={{ flex: 1 }}>
      <AppText variant="small" style={{ color: onCard.soft, fontSize: 12 }}>
        {label}
      </AppText>
      <AppText
        numberOfLines={1}
        adjustsFontSizeToFit
        style={{ color: onCard.strong, fontSize: 16, fontWeight: '700', marginTop: 2 }}
      >
        {money(value)}
      </AppText>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Title
            text={t('accounts.title')}
            numberOfLines={1}
            style={{ fontSize: 28, lineHeight: 37 }}
          />
        </View>
        <RoundButton
          icon="search"
          label={t('shared.search')}
          onPress={() => router.push('/shared/search')}
        />
        <RoundButton icon="more" label={t('shared.tools')} onPress={() => setTools(true)} />
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 170 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.green} />
        }
      >
        {!funds && !failed && <ActivityIndicator color={colors.green} style={{ marginTop: 60 }} />}
        {!funds && failed && (
          <EmptyState
            icon="warn"
            title={t('home.loadFailed')}
            action={<Button kind="secondary" label={t('common.retry')} onPress={reload} />}
          />
        )}
        {funds && (
          <>
            <FundHero
              label={t('shared.balance')}
              count={
                open.length === 1
                  ? t('shared.openOne')
                  : t('shared.openMany', { count: open.length })
              }
              amount={balance}
              currency={currency}
              hidden={hidden}
              more={
                collected > 0
                  ? {
                      view: t('shared.viewFunds'),
                      hide: t('shared.hideFunds'),
                      rows: open.map((f) => (
                        <View
                          key={f.id}
                          style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}
                        >
                          <FundMark fund={markOf(f)} size={29} />
                          <AppText
                            variant="label"
                            numberOfLines={1}
                            style={{ color: onCard.strong, flex: 1 }}
                          >
                            {f.name}
                          </AppText>
                          <AppText variant="label" style={{ color: onCard.strong }}>
                            {money(f.currentBalance)}
                          </AppText>
                        </View>
                      )),
                    }
                  : null
              }
            >
              {collected > 0 ? (
                <>
                  <View
                    style={{
                      height: 8,
                      borderRadius: 4,
                      overflow: 'hidden',
                      backgroundColor: 'rgba(255,255,255,0.18)',
                      marginTop: 13,
                      marginBottom: 11,
                    }}
                  >
                    <View
                      style={{
                        width: `${Math.min(100, (100 * balance) / collected)}%`,
                        height: 8,
                        backgroundColor: '#94e6ba',
                      }}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    {legend(t('shared.collected'), collected)}
                    {legend(t('shared.spentRefunded'), collected - balance)}
                  </View>
                </>
              ) : null}
            </FundHero>
            <MoneyTabs value="shared" />
            {funds.length ? (
              <>
                <SectionLine
                  title={t('shared.title')}
                  link={status === 'all' ? t('shared.filter') : t(`shared.${status}`)}
                  onLink={() => setFiltering(true)}
                />
                {shown.map((f) => (
                  <SharedCard
                    key={f.id}
                    fund={f}
                    currency={currency}
                    hidden={hidden}
                    onPress={() => router.push({ pathname: '/shared/[id]', params: { id: f.id } })}
                  />
                ))}
                {!shown.length && (
                  <EmptyState
                    icon="search"
                    title={t('shared.noMatchTitle')}
                    text={t('shared.noMatchText')}
                    action={
                      <Button
                        kind="link"
                        label={t('shared.clearSearch')}
                        onPress={() => setStatus('all')}
                      />
                    }
                  />
                )}
              </>
            ) : (
              <View style={{ alignItems: 'center', paddingTop: 18, paddingBottom: 15 }}>
                <View style={{ flexDirection: 'row', marginBottom: 14 }}>
                  {['A', 'B', 'C'].map((n, i) => (
                    <View key={n} style={{ marginLeft: i ? -14 : 0 }}>
                      <PersonAvatar person={{ name: n, image: null }} size={58} ring={colors.bg} />
                    </View>
                  ))}
                </View>
                <AppText variant="heading" center style={{ fontSize: 20 }}>
                  {t('shared.firstTitle')}
                </AppText>
                <AppText center tone="muted" style={{ marginTop: 6, marginBottom: 16 }}>
                  {t('shared.firstText')}
                </AppText>
                <View style={{ alignSelf: 'stretch' }}>
                  <Button label={t('shared.createFirst')} onPress={create} />
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>
      {funds?.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('shared.create')}
          onPress={create}
          style={({ pressed }) => ({
            position: 'absolute',
            right: 20,
            bottom: insets.bottom + 96,
            width: 58,
            height: 58,
            borderRadius: 19,
            backgroundColor: pressed ? colors.greenPressed : colors.green,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 4,
          })}
        >
          <Icon name="shared" color={colors.onGreen} size={25} />
          <View style={{ position: 'absolute', right: 8, top: 8 }}>
            <Icon name="plus" color={colors.onGreen} size={15} />
          </View>
        </Pressable>
      ) : null}

      <BottomSheet visible={tools} onClose={() => setTools(false)} title={t('shared.tools')}>
        <PersonOption
          first
          icon="plus"
          tint="mint"
          label={t('shared.create')}
          desc={t('shared.createDesc')}
          onPress={() => fromTools(create)}
        />
        <PersonOption
          icon="archive"
          tint="stone"
          label={t('shared.archived')}
          desc={t('shared.archivedDesc')}
          onPress={() =>
            fromTools(() => router.push({ pathname: '/shared/search', params: { archived: '1' } }))
          }
        />
      </BottomSheet>

      <BottomSheet
        visible={filtering}
        onClose={() => setFiltering(false)}
        title={t('shared.filterTitle')}
      >
        {(['all', 'open', 'closed'] as const).map((k) => (
          <ListRow
            key={k}
            title={t(`shared.${k}`)}
            trailing={
              k === status ? <Icon name="check" color={colors.credit} size={20} /> : <View />
            }
            onPress={() => {
              setStatus(k);
              setFiltering(false);
            }}
          />
        ))}
      </BottomSheet>
    </View>
  );
}
