import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, sink } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { TKey } from '@/i18n/translate';
import { useTheme } from '@/theme';
import { hasSeen, markSeen, type Seen, type TopicId } from './index';

/** Parts of the screen a guide can light up. */
type SpotId = 'balance' | 'accounts' | 'record' | 'menu' | Exclude<Seen, 'tour'>;
type Stop = { spot: SpotId; title: TKey; text: TKey; topic?: TopicId };

const TOUR: Stop[] = (['balance', 'accounts', 'record', 'menu'] as const).map((spot) => ({
  spot,
  title: `help.tour.${spot}`,
  text: `help.tour.${spot}Text`,
}));

const spots = new Map<SpotId, View>();
/** Props of the View around a part a guide points at. */
export const guideSpot = (id: SpotId) => ({
  collapsable: false,
  ref: (view: View | null) => {
    if (view) spots.set(id, view);
    else spots.delete(id);
  },
});

let stops: Stop[] | null = null;
const listeners = new Set<() => void>();
function setStops(next: Stop[] | null) {
  stops = next;
  for (const l of listeners) l();
}

let again = false;
/** Back to Home, with its tour from the first stop. */
export function replayTour() {
  again = true;
  router.dismissTo('/');
}

/** Once `ready`, on the first visit of a screen: the tour of Home, or the tip of a feature. */
export function useFirstVisit(what: Seen, ready: boolean, before?: () => void) {
  const prepare = useRef(before);
  useEffect(() => {
    prepare.current = before;
  });
  useFocusEffect(
    useCallback(() => {
      const tour = what === 'tour';
      if (!ready || (hasSeen(what) && !(tour && again))) return;
      // After the screen has arrived and stopped moving.
      const timer = setTimeout(() => {
        const next: Stop[] =
          what === 'tour'
            ? TOUR
            : [
                {
                  spot: what,
                  title: `help.tips.${what}`,
                  text: `help.tips.${what}Text`,
                  topic: what,
                },
              ];
        if (stops || !spots.has(next[0].spot)) return;
        again = false;
        markSeen(what);
        prepare.current?.();
        setStops(next);
      }, 700);
      return () => clearTimeout(timer);
    }, [ready, what]),
  );
}

/** Draws the tour or the tip over the whole app, tab bar included. */
export function GuideHost() {
  const now = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => stops,
  );
  return now ? <Guide stops={now} /> : null;
}

const PAD = 6;
const TIP = 304;
/** Room a tip needs under what it explains. */
const TIP_HEIGHT = 210;
const GLIDE = { duration: 360, easing: Easing.bezier(0.2, 0.9, 0.3, 1) };

/** Lights up one part of the screen at a time and explains it (design guide()). */
function Guide({ stops }: { stops: Stop[] }) {
  const { t } = useI18n();
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const layer = useRef<View>(null);
  const [at, setAt] = useState(0);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number }>();
  const [screen, setScreen] = useState({ width: 0, height: 0 });
  const stop = stops[at];
  const last = at === stops.length - 1;
  const close = () => setStops(null);

  useEffect(() => {
    if (!screen.width) return;
    const target = spots.get(stop.spot);
    if (!target) return setStops(null);
    // Both in the same window, so the status bar cancels out.
    layer.current?.measureInWindow((left, top) =>
      target.measureInWindow((x, y, w, h) => setBox({ x: x - left, y: y - top, w, h })),
    );
  }, [stop, screen]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setStops(null);
      return true;
    });
    return () => back.remove();
  }, []);

  const x = Math.max(8, (box?.x ?? 0) - PAD);
  const y = (box?.y ?? 0) - PAD;
  const w = Math.min(screen.width - 8 - x, (box?.w ?? 0) + PAD * 2);
  const h = (box?.h ?? 0) + PAD * 2;
  const round = w < 90 ? 45 : 28;
  const hole = useAnimatedStyle(() => ({
    left: withTiming(x, GLIDE),
    top: withTiming(y, GLIDE),
    width: withTiming(w, GLIDE),
    height: withTiming(h, GLIDE),
    borderRadius: withTiming(round, GLIDE),
  }));

  const below = y + h + 14 + TIP_HEIGHT < screen.height - insets.bottom;
  const middle = x + w / 2;
  const left = Math.max(16, Math.min(screen.width - 16 - TIP, middle - TIP / 2));
  const paper = scheme === 'dark' ? '#253f36' : colors.bg;
  return (
    <View
      ref={layer}
      accessibilityViewIsModal
      onLayout={(e) => setScreen(e.nativeEvent.layout)}
      // Nothing under the guide takes touches.
      onStartShouldSetResponder={() => true}
      style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}
    >
      {box ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: 'absolute',
                boxShadow: '0 0 0 3px #ffca62, 0 0 0 1000px #0a261eb0',
              },
              hole,
            ]}
          />
          <Animated.View
            key={at}
            entering={ZoomIn.duration(300)}
            accessibilityLiveRegion="polite"
            style={{
              position: 'absolute',
              left,
              ...(below ? { top: y + h + 14 } : { bottom: screen.height - y + 14 }),
              width: TIP,
              paddingTop: 19,
              paddingHorizontal: 20,
              paddingBottom: 16,
              borderRadius: 22,
              backgroundColor: paper,
              boxShadow: '0 18px 32px #0a261e40',
            }}
          >
            <View
              style={{
                position: 'absolute',
                left: Math.max(16, Math.min(TIP - 32, middle - left - 8)),
                [below ? 'top' : 'bottom']: -7,
                width: 16,
                height: 16,
                backgroundColor: paper,
                transform: [{ rotate: '45deg' }],
              }}
            />
            <AppText variant="heading" accessibilityRole="header" style={{ fontSize: 19 }}>
              {t(stop.title)}
            </AppText>
            <AppText style={{ marginTop: 7, marginBottom: 14, fontSize: 14.5 }}>
              {t(stop.text)}
            </AppText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={{ marginRight: 'auto' }}>
                {stop.topic ? (
                  <Button
                    kind="link"
                    label={t('help.learnMore')}
                    onPress={() => {
                      close();
                      router.push({
                        pathname: '/help/topic',
                        params: { id: stop.topic, over: '1' },
                      });
                    }}
                  />
                ) : (
                  <View
                    accessible
                    accessibilityLabel={t('help.tour.stop', { n: at + 1, of: stops.length })}
                    style={{ flexDirection: 'row', gap: 5 }}
                  >
                    {stops.map((s, i) => (
                      <View
                        key={s.spot}
                        style={{
                          width: i === at ? 19 : 7,
                          height: 7,
                          borderRadius: 5,
                          backgroundColor: i === at ? colors.green : `${colors.ink}2e`,
                        }}
                      />
                    ))}
                  </View>
                )}
              </View>
              {last ? null : <Button kind="link" label={t('help.tour.skip')} onPress={close} />}
              <Pressable
                accessibilityRole="button"
                hitSlop={6}
                onPress={() => (last ? close() : setAt(at + 1))}
                style={({ pressed }) => ({
                  height: 42,
                  paddingHorizontal: 20,
                  borderRadius: 14,
                  justifyContent: 'center',
                  backgroundColor: pressed ? colors.greenPressed : colors.green,
                  ...sink(pressed),
                })}
              >
                <AppText variant="button" style={{ color: colors.onGreen, fontSize: 14.5 }}>
                  {t(stop.topic ? 'help.gotIt' : last ? 'help.tour.done' : 'help.tour.next')}
                </AppText>
              </Pressable>
            </View>
          </Animated.View>
        </>
      ) : null}
    </View>
  );
}
