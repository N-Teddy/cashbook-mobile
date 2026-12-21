import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { AccountArt, FaceArt, FundArt } from '@/art';
import { Icon } from '@/components/icon';
import { AppText, sink } from '@/components/ui';
import { GROUPS, type GroupId, POPULAR } from '@/features/help';
import { replayTour } from '@/features/help/guide';
import { SupportRow, TopicList } from '@/features/help/ui';
import { Desk } from '@/features/home/desk';
import { AmberCard, Panel, SectionLine, STITCH } from '@/features/home/ui';
import { HeroPanel } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';

/** Help centre (design "help"), from the menu. */
export default function Help() {
  const { t } = useI18n();
  const { hero, paper, muted } = useTheme().colors;
  return (
    <Desk title={t('help.title')} onBack={() => router.back()}>
      <View style={{ marginTop: 6, marginBottom: 14 }}>
        <HeroPanel
          round={24}
          stitch={STITCH}
          style={{ paddingTop: 20, paddingHorizontal: 18, paddingBottom: 18 }}
        >
          <AppText
            variant="heading"
            accessibilityRole="header"
            style={{ color: hero.fg, marginHorizontal: 4, marginBottom: 13 }}
          >
            {t('help.ask')}
          </AppText>
          <Pressable
            accessibilityRole="search"
            onPress={() => router.push('/help/search')}
            style={({ pressed }) => ({
              height: 48,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 15,
              borderRadius: 16,
              backgroundColor: paper,
              ...sink(pressed),
            })}
          >
            <Icon name="search" color={muted} size={18} />
            <AppText style={{ fontSize: 15 }}>{t('help.search')}</AppText>
          </Pressable>
        </HeroPanel>
      </View>
      {[GROUPS.slice(0, 2), GROUPS.slice(2)].map((pair) => (
        <View key={pair[0]} style={{ flexDirection: 'row', gap: 11, marginBottom: 11 }}>
          {pair.map((id) => (
            <GroupCard key={id} id={id} />
          ))}
        </View>
      ))}
      <View style={{ marginTop: 3 }}>
        <AmberCard
          icon="star"
          title={t('help.tour.again')}
          text={t('help.tour.againText')}
          onPress={replayTour}
        />
      </View>
      <SectionLine title={t('help.often')} />
      <TopicList ids={POPULAR} />
      <SectionLine title={t('help.stuck')} />
      <SupportRow />
    </Desk>
  );
}

function GroupCard({ id }: { id: GroupId }) {
  const { t } = useI18n();
  const { stage } = useTheme().colors;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/help/group', params: { id } })}
      style={({ pressed }) => ({ flex: 1, ...sink(pressed) })}
    >
      <Panel
        style={{
          flex: 1,
          alignItems: 'center',
          paddingTop: 16,
          paddingHorizontal: 9,
          paddingBottom: 12,
        }}
      >
        {id === 'people' ? (
          <FaceArt name="family" size={66} />
        ) : (
          <View
            style={{
              width: 66,
              height: 66,
              borderRadius: 33,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: id === 'aside' ? stage.sun : stage.mint,
            }}
          >
            {id === 'money' ? (
              <AccountArt name="wallet" size={48} />
            ) : (
              <FundArt name={id === 'aside' ? 'shield' : 'folder'} size={48} />
            )}
          </View>
        )}
        <AppText variant="bodyStrong" center style={{ marginTop: 9, fontSize: 15 }}>
          {t(`help.groups.${id}`)}
        </AppText>
        <AppText variant="small" center style={{ marginTop: 3, fontSize: 12.5, lineHeight: 18 }}>
          {t(`help.groups.${id}Text`)}
        </AppText>
      </Panel>
    </Pressable>
  );
}
