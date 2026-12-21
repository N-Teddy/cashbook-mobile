import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { SpotArt, type SpotName } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, DashedLine, rowTint, Title } from '@/components/ui';
import type { Tint } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { useActiveProfile } from '@/features/profiles';
import { type TKey, useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { pointKeys, TOPICS, type TopicId } from './index';

/** White card of rows with dashed lines between them (design .toolCard). */
export function Rows({ children }: { children: ReactNode[] }) {
  const { colors } = useTheme();
  return (
    <Panel style={{ borderRadius: 22, paddingVertical: 2, paddingHorizontal: 14 }}>
      {children.map((row, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed lists of rows
        <View key={i}>
          {i ? <DashedLine color={colors.line} /> : null}
          {row}
        </View>
      ))}
    </Panel>
  );
}

/** One row of the card: round icon, title, a small line (design .toolRow). */
export function HelpRow({
  icon,
  tint,
  title,
  text,
  tail,
  onPress,
}: {
  icon: IconName;
  tint: Tint;
  title: string;
  text?: string;
  /** In place of the chevron. */
  tail?: ReactNode;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessible={!tail}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 66,
        paddingVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        ...rowTint(pressed),
      })}
    >
      <Token icon={icon} tint={tint} round />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" style={{ fontSize: 15 }}>
          {title}
        </AppText>
        {text ? (
          <AppText variant="small" style={{ fontSize: 12.5, lineHeight: 18, marginTop: 1 }}>
            {text}
          </AppText>
        ) : null}
      </View>
      {tail ?? <Icon name="next" color={colors.muted} size={17} />}
    </Pressable>
  );
}

/** `over`: opened from a screen, so the topics offer no way to leave it. */
export function TopicList({ ids, over }: { ids: TopicId[]; over?: boolean }) {
  const { t } = useI18n();
  return (
    <Rows>
      {ids.map((id) => {
        const [icon, tint] = TOPICS[id].points[0];
        return (
          <HelpRow
            key={id}
            icon={icon}
            tint={tint}
            title={t(`help.topics.${id}.title`)}
            onPress={() =>
              router.push({ pathname: '/help/topic', params: { id, ...(over && { over: '1' }) } })
            }
          />
        );
      })}
    </Rows>
  );
}

export function SupportRow() {
  const { t } = useI18n();
  return (
    <Rows>
      {[
        <HelpRow
          key="support"
          icon="mail"
          tint="sky"
          title={t('help.support')}
          text={t('help.supportText')}
          onPress={() => router.push('/help/contact')}
        />,
      ]}
    </Rows>
  );
}

/** Picture, title and lead in the middle of the page (design .hpIntro). */
export function Intro({ art, title, text }: { art: SpotName; title: string; text: string }) {
  return (
    <View style={{ alignItems: 'center', marginBottom: 18 }}>
      <SpotArt name={art} size="help" />
      <Title text={title} center style={{ fontSize: 27, lineHeight: 34, letterSpacing: -1.1 }} />
      <AppText center style={{ marginTop: 10, marginHorizontal: 6 }}>
        {text}
      </AppText>
    </View>
  );
}

/** What a topic says, point by point (design .hpPoint); the first `count` only, if given. */
export function Points({ id, count }: { id: TopicId; count?: number }) {
  const { t } = useI18n();
  return (
    <Rows>
      {TOPICS[id].points.slice(0, count).map(([icon, tint], i) => {
        const [title, text] = pointKeys(id, i);
        return (
          <View key={title} style={{ flexDirection: 'row', gap: 13, paddingVertical: 14 }}>
            <Token icon={icon} tint={tint} size={40} round />
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong" style={{ fontSize: 15 }}>
                {t(title)}
              </AppText>
              <AppText variant="small" style={{ fontSize: 13, lineHeight: 19.5, marginTop: 3 }}>
                {t(text)}
              </AppText>
            </View>
          </View>
        );
      })}
    </Rows>
  );
}

const PARTS = [
  { key: 'help.show.emergency', amount: 50000, color: '#398468' },
  { key: 'help.show.vacation', amount: 25000, color: '#f4a83f' },
  { key: 'funds.unallocated', amount: 175000, color: '#b9c6bd' },
] as const satisfies readonly { key: TKey; amount: number; color: string }[];
const ASKS = [
  ['help.show.category', 'help.show.categoryAsk', 'help.show.categoryIs'],
  ['help.show.tags', 'help.show.tagsAsk', 'help.show.tagsAre'],
  ['help.show.collection', 'help.show.collectionAsk', 'help.show.collectionIs'],
] as const satisfies readonly [TKey, TKey, TKey][];

/** The idea of a topic as a picture (design .hpShow): the same money by purpose, or an entry's labels. */
export function Show({ what }: { what: 'split' | 'labels' }) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  const { profile } = useActiveProfile();
  const money = (v: number) => formatMoney(v, profile?.currency ?? 'XAF', lang);
  return (
    <View
      style={{
        marginBottom: 12,
        paddingTop: 15,
        paddingHorizontal: 16,
        paddingBottom: 13,
        borderRadius: 22,
        borderWidth: 1.4,
        borderStyle: 'dashed',
        borderColor: colors.hero.stitch,
      }}
    >
      <AppText variant="bodyStrong" style={{ fontSize: 14, marginBottom: 10 }}>
        {what === 'split'
          ? t('help.show.splitTitle', { amount: money(250000) })
          : t('help.show.dinner', { amount: money(25000) })}
      </AppText>
      {what === 'split' ? (
        <>
          <View style={{ flexDirection: 'row', gap: 3, height: 16, marginBottom: 10 }}>
            {PARTS.map((p, i) => (
              <View
                key={p.key}
                style={{
                  flex: p.amount,
                  borderRadius: 6,
                  backgroundColor: i === 2 ? `${colors.ink}29` : p.color,
                }}
              />
            ))}
          </View>
          {PARTS.map((p) => (
            <View
              key={p.key}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 }}
            >
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: p.color }} />
              <AppText variant="label" style={{ flex: 1, fontSize: 13.5, fontWeight: '600' }}>
                {t(p.key)}
              </AppText>
              <AppText variant="label" style={{ fontSize: 13.5 }}>
                {money(p.amount)}
              </AppText>
            </View>
          ))}
        </>
      ) : (
        ASKS.map(([name, ask, is], i) => (
          <View key={name} style={{ paddingVertical: 7 }}>
            {i ? <DashedLine color={colors.line} /> : null}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <AppText variant="label" style={{ flex: 1, fontSize: 13.5 }}>
                {t(name)}
              </AppText>
              <AppText variant="label" style={{ fontSize: 13.5, color: colors.link }}>
                {t(is)}
              </AppText>
            </View>
            <AppText variant="small" style={{ fontSize: 12.5 }}>
              {t(ask)}
            </AppText>
          </View>
        ))
      )}
    </View>
  );
}
