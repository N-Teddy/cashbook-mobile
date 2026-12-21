import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, BottomSheet, Button, EmptyState, Title } from '@/components/ui';
import { HeroBar, HeroLine, HeroTile } from '@/features/accounts/hero';
import { ChoiceBox, Fab, MoneyTabs } from '@/features/accounts/ui';
import { FundHero } from '@/features/funds/ui';
import { HelpDot } from '@/features/help/dot';
import { guideSpot, useFirstVisit } from '@/features/help/guide';
import { useHomePrefs } from '@/features/home';
import { RoundButton, SectionLine } from '@/features/home/ui';
import { FacesArt, PersonOption } from '@/features/people/ui';
import { useActiveProfile } from '@/features/profiles';
import { useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { isClosed, useSharedFunds } from './index';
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
  useFirstVisit('shared', !!funds);
  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };
  const fromTools = (go: () => void) => {
    setTools(false);
    go();
  };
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
            <View {...guideSpot('shared')}>
              <FundHero
                art="shared"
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
                          <HeroLine key={f.id} label={f.name} value={money(f.currentBalance)} />
                        )),
                      }
                    : null
                }
              >
                {collected > 0 ? (
                  <>
                    <HeroBar
                      parts={[{ id: 'left', color: '#94e6ba', amount: balance }]}
                      rest={collected - balance}
                    />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <HeroTile
                        label={t('shared.collected')}
                        text={money(collected)}
                        currency={currency}
                      />
                      <HeroTile
                        label={t('shared.spentRefunded')}
                        text={money(collected - balance)}
                        currency={currency}
                      />
                    </View>
                  </>
                ) : null}
              </FundHero>
            </View>
            <MoneyTabs value="shared" />
            {funds.length ? (
              <>
                <SectionLine
                  title={t('shared.title')}
                  mark={<HelpDot topic="shared" />}
                  link={status === 'all' ? t('shared.filter') : t(`shared.${status}`)}
                  linkIcon="sliders"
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
                    art="lens"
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
              <View style={{ alignItems: 'center', paddingTop: 34 }}>
                <FacesArt faces={[3, 0, 2]} />
                <AppText variant="heading" center style={{ fontSize: 22 }}>
                  {t('shared.firstTitle')}
                </AppText>
                <AppText center style={{ marginTop: 9, marginBottom: 20, maxWidth: 300 }}>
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
        <Fab icon="shared" plus label={t('shared.create')} onPress={create} />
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
        <ChoiceBox
          items={['all', 'open', 'closed'] as const}
          value={status}
          label={(k) => t(`shared.${k}`)}
          onChange={(k) => {
            setStatus(k);
            setFiltering(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}
