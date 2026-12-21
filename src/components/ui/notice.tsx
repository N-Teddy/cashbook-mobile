import { View } from 'react-native';
import { SpotArt, type SpotName } from '@/art';
import { useTheme } from '@/theme';
import { Icon, type IconName } from '../icon';
import { AppText } from './text';

/** Inline message box: calm green for information, warm red for errors (design .pNotice / .pError). */
export function Notice({
  text,
  kind = 'info',
  icon,
}: {
  text: string;
  kind?: 'info' | 'error';
  icon?: IconName;
}) {
  const { colors } = useTheme();
  const c = kind === 'error' ? colors.error : colors.notice;
  return (
    <View
      accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={{
        marginTop: 16,
        flexDirection: 'row',
        gap: 9,
        alignItems: 'center',
        padding: 14,
        borderRadius: 15,
        backgroundColor: c.bg,
      }}
    >
      <Icon name={icon ?? (kind === 'error' ? 'warn' : 'shield')} color={c.fg} size={18} />
      <AppText variant="small" style={{ flex: 1, color: c.fg, marginTop: 0 }}>
        {text}
      </AppText>
    </View>
  );
}

/** Centred empty-list state: illustration or icon tile, title, one line of direction and an optional action below. */
export function EmptyState({
  icon,
  art,
  title,
  text,
  action,
}: {
  icon?: IconName;
  /** Drawn in place of the icon (design .pBlank .spot). */
  art?: SpotName;
  title: string;
  text?: string;
  action?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        marginTop: art ? 22 : 36,
        marginBottom: 36,
        marginHorizontal: 15,
        alignItems: 'center',
      }}
    >
      {art ? (
        <View style={{ marginBottom: 8 }}>
          <SpotArt name={art} size="blank" />
        </View>
      ) : icon ? (
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: colors.tile.bg,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
          }}
        >
          <Icon name={icon} color={colors.tile.fg} size={28} />
        </View>
      ) : null}
      <AppText variant="heading" center>
        {title}
      </AppText>
      {text && (
        <AppText center style={{ marginTop: 8 }}>
          {text}
        </AppText>
      )}
      {action && <View style={{ marginTop: 20, alignSelf: 'stretch' }}>{action}</View>}
    </View>
  );
}
