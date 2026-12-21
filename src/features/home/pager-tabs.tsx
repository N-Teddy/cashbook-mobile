import { withLayoutContext } from 'expo-router';
import {
  createNavigatorFactory,
  type DefaultNavigatorOptions,
  type ParamListBase,
  type TabActionHelpers,
  type TabNavigationState,
  TabRouter,
  type TabRouterOptions,
  useNavigationBuilder,
} from 'expo-router/react-navigation';
import { StyleSheet, View } from 'react-native';
import { TabBar, type TabEvents } from './tab-bar';
import { TabSwipe } from './tab-swipe';

type Props = DefaultNavigatorOptions<
  ParamListBase,
  string | undefined,
  TabNavigationState<ParamListBase>,
  object,
  TabEvents,
  unknown
> &
  TabRouterOptions;

/**
 * Bottom tabs rendered as a pager: every tab stays mounted side by side and follows the finger
 * (TabSwipe), like WhatsApp. The stock tab view hides unfocused tabs, which rules out a live swipe.
 */
function PagerTabsNavigator({
  id,
  initialRouteName,
  backBehavior,
  children,
  screenOptions,
}: Props) {
  const { state, navigation, descriptors, NavigationContent } = useNavigationBuilder<
    TabNavigationState<ParamListBase>,
    TabRouterOptions,
    TabActionHelpers<ParamListBase>,
    object,
    TabEvents
  >(TabRouter, { id, initialRouteName, backBehavior, children, screenOptions });

  const go = (index: number) => navigation.navigate(state.routes[index].name);

  return (
    <NavigationContent>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          {state.routes.map((route, index) => (
            <View
              key={route.key}
              style={StyleSheet.absoluteFill}
              // The wrapper stays put while its page slides. Only the current page takes touches: an
              // off-screen page could keep its old hit area and swallow taps meant for Home.
              pointerEvents={index === state.index ? 'box-none' : 'none'}
              // Off-screen tabs are hidden from screen readers.
              importantForAccessibility={index === state.index ? 'auto' : 'no-hide-descendants'}
              accessibilityElementsHidden={index !== state.index}
            >
              <TabSwipe index={index} count={state.routes.length} onGo={go}>
                {descriptors[route.key].render()}
              </TabSwipe>
            </View>
          ))}
        </View>
        {/* Over the pages: they show through the dip around the + button. */}
        <TabBar state={state} navigation={navigation} />
      </View>
    </NavigationContent>
  );
}

export const PagerTabs = withLayoutContext(createNavigatorFactory(PagerTabsNavigator)().Navigator);
