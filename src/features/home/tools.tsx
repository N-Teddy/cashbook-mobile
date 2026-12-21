import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '@/components/icon';
import { AppText, rowTint } from '@/components/ui';
import { DashedLine, HeroPanel } from '@/features/profiles/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme';
import { DeskSection } from './desk';
import { MODULES, type ModuleId, SHORTCUTS, TOOL_GROUPS } from './index';
import { Panel, STITCH, Token } from './ui';

/** Green card at the top of All tools and Edit shortcuts: the five spots of Home (design .toolHome). */
export function ToolHome({
  title,
  right,
  chosen,
}: {
  title: string;
  right: ReactNode;
  chosen: ModuleId[];
}) {
  const { t } = useI18n();
  const { hero } = useTheme().colors;
  return (
    <HeroPanel
      round={24}
      stitch={STITCH}
      style={{ paddingTop: 16, paddingBottom: 15, paddingHorizontal: 12 }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginHorizontal: 6,
          marginBottom: 13,
        }}
      >
        <AppText variant="bodyStrong" style={{ flexShrink: 1, color: hero.fg, fontSize: 15 }}>
          {title}
        </AppText>
        {right}
      </View>
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {Array.from({ length: SHORTCUTS }, (_, i) => {
          const id = chosen[i];
          return (
            <View key={id ?? `empty-${i}`} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              {id ? (
                <Token icon={MODULES[id].icon} tint={MODULES[id].tint} size={44} round />
              ) : (
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    borderWidth: 1.4,
                    borderStyle: 'dashed',
                    borderColor: hero.sub,
                  }}
                />
              )}
              <AppText
                variant="label"
                center
                numberOfLines={2}
                style={{ color: id ? hero.fg : hero.sub, fontSize: 10.5, lineHeight: 13 }}
              >
                {id ? t(`modules.${id}`) : t('tools.empty')}
              </AppText>
            </View>
          );
        })}
      </View>
    </HeroPanel>
  );
}

/**
 * Every tool as a described row, by group (design .toolCard). While editing, a numbered circle shows
 * a chosen tool's spot on Home, and the rest are off once all spots are taken.
 */
export function ToolGroups({
  chosen,
  editing,
  onPress,
}: {
  chosen: ModuleId[];
  editing?: boolean;
  onPress: (id: ModuleId) => void;
}) {
  const { t } = useI18n();
  const { colors } = useTheme();
  return TOOL_GROUPS.map((g) => (
    <View key={g.title}>
      <DeskSection title={t(g.title)} />
      <Panel style={{ borderRadius: 22, paddingVertical: 2, paddingHorizontal: 14 }}>
        {g.ids.map((id, i) => {
          const spot = chosen.indexOf(id);
          const off = editing && spot < 0 && chosen.length >= SHORTCUTS;
          return (
            <View key={id}>
              {i ? <DashedLine color={colors.line} /> : null}
              <Pressable
                accessibilityRole={editing ? 'checkbox' : 'button'}
                accessibilityState={editing ? { checked: spot >= 0, disabled: off } : undefined}
                disabled={off}
                onPress={() => onPress(id)}
                style={({ pressed }) => ({
                  minHeight: 66,
                  paddingVertical: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  opacity: off ? 0.45 : 1,
                  ...rowTint(pressed),
                })}
              >
                <Token icon={MODULES[id].icon} tint={MODULES[id].tint} round />
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong" style={{ fontSize: 15 }}>
                    {t(`modules.${id}`)}
                  </AppText>
                  <AppText variant="small" style={{ fontSize: 12, lineHeight: 17, marginTop: 1 }}>
                    {t(`tools.notes.${id}`)}
                  </AppText>
                </View>
                {editing ? (
                  <View
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 13,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: spot < 0 ? 1.4 : 0,
                      borderStyle: 'dashed',
                      borderColor: colors.hero.stitch,
                      backgroundColor: spot < 0 ? 'transparent' : colors.dial.on,
                    }}
                  >
                    {spot < 0 ? null : (
                      <AppText
                        variant="label"
                        style={{ color: colors.dial.onFg, fontSize: 12, fontWeight: '800' }}
                      >
                        {spot + 1}
                      </AppText>
                    )}
                  </View>
                ) : (
                  <>
                    {spot < 0 ? null : (
                      <View
                        style={{
                          paddingVertical: 1,
                          paddingHorizontal: 8,
                          borderRadius: 10,
                          backgroundColor: colors.pin.bg,
                        }}
                      >
                        <AppText variant="label" style={{ color: colors.pin.fg, fontSize: 10.5 }}>
                          {t('tools.onHome')}
                        </AppText>
                      </View>
                    )}
                    <Icon name="next" color={colors.muted} size={17} />
                  </>
                )}
              </Pressable>
            </View>
          );
        })}
      </Panel>
    </View>
  ));
}
