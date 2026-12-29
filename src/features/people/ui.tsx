import { Image } from 'expo-image';
import { router } from 'expo-router';
import { type ReactNode, useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { API_URL, type Person } from '@/api';
import { PortraitArt, SparkArt } from '@/art';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, Button, Input, rowTint, sink } from '@/components/ui';
import { useStepBack } from '@/features/accounts';
import type { Tint } from '@/features/home';
import { Amount, type EntryLook, STITCH, Token } from '@/features/home/ui';
import { DashedLine, HeroPanel, Ring } from '@/features/profiles/ui';
import { type TKey, useI18n } from '@/i18n';
import { formatMoney } from '@/lib/format';
import { groupDigits, ungroupDigits } from '@/lib/money';
import { CARD_SHADOW, useTheme } from '@/theme';
import { directionOf, type EntryLabel, initials, type Kind, personEntry } from './index';

/** Photo, the avatar drawn by the API, or initials on the design's sage disc (design .pFace / .pLetters). */
export function PersonAvatar({
  person,
  size = 45,
  ring,
}: {
  person: Pick<Person, 'name' | 'image' | 'avatar'>;
  size?: number;
  /** Outline colour, for overlapping faces (design .pStack). */
  ring?: string;
}) {
  const c = { bg: '#e3e9dc', fg: '#375f4b' };
  const frame = {
    width: size,
    height: size,
    borderRadius: size / 2,
    ...(ring ? { borderWidth: 2, borderColor: ring } : {}),
  };
  // The API draws one when there is no photo.
  const uri = person.image || (person.avatar ? `${API_URL}${person.avatar}` : '');
  // Tried again before the initials: a picture new to the phone and shown twice at once can fail one
  // of the two on Android, whose cache reads the file while it is still being written.
  const [failed, setFailed] = useState({ uri, times: 0 });
  const times = failed.uri === uri ? failed.times : 0;
  if (uri && times < 3)
    return (
      // expo-image, not React Native's: the avatars are SVG, which that one cannot show on Android.
      <Image
        key={times}
        source={uri}
        style={[frame, { backgroundColor: c.bg }]}
        onError={() => setFailed({ uri, times: times + 1 })}
      />
    );
  const letters = initials(person.name);
  return (
    <View
      style={[frame, { backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }]}
    >
      {letters ? (
        <AppText
          variant="bodyStrong"
          style={{ color: c.fg, fontSize: size * 0.34, fontWeight: '800' }}
        >
          {letters}
        </AppText>
      ) : (
        <Icon name="user" color={c.fg} size={size * 0.5} />
      )}
    </View>
  );
}

export const DIRECTION_KEY = {
  owed: 'people.owesYou',
  owing: 'people.youOwe',
  settled: 'people.settled',
} as const satisfies Record<string, TKey>;

export const FILTER_KEY = { all: 'people.all', ...DIRECTION_KEY } as const;

/** Money actions of the record sheet (design `types`: icon, title, description, tint). */
export const KIND_LOOK: Record<Kind, { icon: IconName; tint: Tint }> = {
  lend: { icon: 'outgoing', tint: 'gold' },
  borrow: { icon: 'incoming', tint: 'mint' },
  repay: { icon: 'swap', tint: 'sky' },
  gift: { icon: 'gift', tint: 'lilac' },
  write: { icon: 'edit', tint: 'stone' },
};

/** Name with the relationship (or phone) under it (design .pIdentity). */
export function Identity({
  person,
  size = 45,
}: {
  person: Pick<Person, 'name' | 'image' | 'avatar' | 'relationship' | 'phone'>;
  size?: number;
}) {
  const { t } = useI18n();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
      <PersonAvatar person={person} size={size} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
          {person.name}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
          {person.relationship || person.phone || t('people.personal')}
        </AppText>
      </View>
    </View>
  );
}

/** Person with their balance on the right (design .pRow + personStatus). */
export function PersonRow({
  person,
  currency,
  hidden,
  onPress,
  first,
}: {
  person: Person;
  currency: string;
  hidden: boolean;
  onPress: () => void;
  first?: boolean;
}) {
  const { t, lang } = useI18n();
  const { colors, scheme } = useTheme();
  const net = person.netBalance ?? 0;
  const dir = directionOf(net);
  const used = !!person.transactionCount;
  const tone = !used || !net ? 'muted' : net > 0 ? 'credit' : 'debit';
  const pill =
    scheme === 'dark' ? '#ffffff14' : !used || !net ? '#e6eae5' : net > 0 ? '#dcefdf' : '#fbe3d6';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 67,
        paddingVertical: 10,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <Identity person={person} />
      {person.archivedAt ? (
        <Icon name="next" color={colors.muted} size={17} />
      ) : (
        <View style={{ alignItems: 'flex-end', maxWidth: '48%' }}>
          {!used ? null : net ? (
            <AppText
              variant="bodyStrong"
              tone={tone}
              numberOfLines={1}
              style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}
            >
              {formatMoney(Math.abs(net), currency, lang, { hidden })}
            </AppText>
          ) : (
            <Icon name="check" color={colors.muted} size={16} />
          )}
          <View
            style={{
              marginTop: 4,
              paddingVertical: 2,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor: pill,
            }}
          >
            <AppText
              variant="small"
              tone={tone}
              numberOfLines={1}
              style={{ fontSize: 10.5, lineHeight: 15, fontWeight: '700' }}
            >
              {t(used ? DIRECTION_KEY[dir] : 'people.noEntries')}
            </AppText>
          </View>
        </View>
      )}
    </Pressable>
  );
}

/**
 * Sheet choice with a round tinted token, a description and a chevron (design .pOption). `locked`: it
 * cannot be used now, and `desc` says why (design lockedRow()).
 */
export function PersonOption({
  icon,
  tint,
  label,
  desc,
  onPress,
  danger,
  locked,
  first,
}: {
  icon: IconName;
  tint: Tint;
  label: string;
  desc?: string;
  onPress?: () => void;
  danger?: boolean;
  locked?: boolean;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={desc}
      accessibilityState={{ disabled: locked }}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 75,
        paddingVertical: 11,
        ...rowTint(pressed),
      })}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <View style={{ opacity: locked ? 0.55 : 1 }}>
        <Token icon={icon} tint={locked ? 'stone' : tint} size={46} iconSize={22} round />
      </View>
      <View style={{ flex: 1 }}>
        <AppText
          variant="bodyStrong"
          tone={locked ? 'muted' : danger ? 'debit' : 'ink'}
          style={{ fontSize: 14.5 }}
        >
          {label}
        </AppText>
        {desc ? (
          <AppText variant="small" style={{ fontSize: 12, marginTop: 3 }}>
            {desc}
          </AppText>
        ) : null}
      </View>
      <Icon name={locked ? 'lock' : 'next'} color={colors.muted} size={17} />
    </Pressable>
  );
}

/** Large ringed token on top of a sheet (design .pTray > .token). */
export function SheetToken({ icon, tint }: { icon: IconName; tint: Tint }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignSelf: 'center', marginTop: 5, marginBottom: 20 }}>
      <Ring color={`${colors.tints[tint].fg}57`} gap={4}>
        <Token icon={icon} tint={tint} size={60} iconSize={28} round />
      </Ring>
    </View>
  );
}

/**
 * Asks before a Back that would throw away what was typed in a money form: the handler for the
 * back button, and the sheet to render. Android back asks too.
 */
export function useDiscard(dirty: boolean, leave: () => void = () => router.back()) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  const ask = useCallback(() => setAsking(true), []);
  useStepBack(dirty && !asking, ask);
  return {
    back: () => (dirty ? ask() : leave()),
    sheet: (
      <PersonConfirm
        visible={asking}
        icon="warn"
        tint="gold"
        title={t('tx.discardTitle')}
        text={t('tx.discardText')}
        action={t('tx.discard')}
        danger
        onConfirm={leave}
        onClose={() => setAsking(false)}
        other={{ label: t('tx.keepEditing'), onPress: () => setAsking(false) }}
      />
    ),
  };
}

/** Sheet with a big token, a title, a text and the action (design management() trays). */
export function PersonConfirm({
  visible,
  icon,
  tint,
  title,
  text,
  action,
  onConfirm,
  onClose,
  danger,
  busy,
  other,
}: {
  visible: boolean;
  icon: IconName;
  tint: Tint;
  title: string;
  text: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
  busy?: boolean;
  /** A second way out, in place of Cancel. */
  other?: { label: string; onPress: () => void };
}) {
  const { t } = useI18n();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <SheetToken icon={icon} tint={tint} />
      <AppText variant="heading" center style={{ fontSize: 23, marginBottom: 12 }}>
        {title}
      </AppText>
      <AppText center style={{ marginBottom: 20 }}>
        {text}
      </AppText>
      <View style={{ gap: 6 }}>
        <Button
          kind={danger ? 'danger' : 'primary'}
          label={action}
          loading={busy}
          onPress={onConfirm}
        />
        <Button
          kind="link"
          label={other?.label ?? t('common.cancel')}
          onPress={other?.onPress ?? onClose}
        />
      </View>
    </BottomSheet>
  );
}

/** Three illustrated people side by side, the middle one larger, and two stars (design .pArt). */
export function FacesArt({ faces }: { faces: readonly [number, number, number] }) {
  const { colors } = useTheme();
  const tilt = (deg: number) => ({ transform: [{ rotate: `${deg}deg` }] });
  return (
    <View
      style={{
        flexDirection: 'row',
        alignSelf: 'stretch',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 18,
        marginBottom: 32,
      }}
    >
      <View style={tilt(-12)}>
        <PortraitArt face={faces[0]} size={78} />
      </View>
      <View
        style={{
          marginHorizontal: -17,
          zIndex: 1,
          transform: [{ translateY: -12 }],
          borderRadius: 55,
          borderWidth: 5,
          borderColor: colors.bg,
        }}
      >
        <PortraitArt face={faces[1]} size={99} />
      </View>
      <View style={tilt(12)}>
        <PortraitArt face={faces[2]} size={78} />
      </View>
      <View style={{ position: 'absolute', top: -26, right: '14%' }}>
        <SparkArt />
      </View>
    </View>
  );
}

/** You owe | People owe you on the stitched dark card, with the first faces (design .pTotals). */
export function Totals({
  people,
  currency,
  money,
  onPress,
}: {
  people: Person[];
  currency: string;
  money: (v: number) => string;
  onPress: (dir: 'owing' | 'owed') => void;
}) {
  const { t } = useI18n();
  const half = (sign: 1 | -1) => {
    const group = people.filter((p) => (p.netBalance ?? 0) * sign > 0);
    const total = group.reduce((n, p) => n + Math.abs(p.netBalance ?? 0), 0);
    return (
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(sign < 0 ? 'owing' : 'owed')}
        style={({ pressed }) => ({
          flex: 1,
          minWidth: 0,
          paddingHorizontal: 18,
          ...sink(pressed),
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 5 }}>
          <Icon
            name={sign < 0 ? 'outgoing' : 'incoming'}
            color={sign < 0 ? '#ffc476' : '#98ecc0'}
            size={16}
          />
          <AppText
            variant="label"
            numberOfLines={1}
            style={{ color: '#fffbf1', fontSize: 13, flexShrink: 1 }}
          >
            {t(sign < 0 ? 'people.youOwe' : 'people.peopleOweYou')}
          </AppText>
        </View>
        <Amount text={money(total)} currency={currency} size={24} unit={12.7} color="#ffffff" />
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 31, marginTop: 13 }}>
          {group.length ? (
            group.slice(0, 3).map((p, i) => (
              <View key={p.id} style={{ marginLeft: i ? -6 : 0 }}>
                <PersonAvatar person={p} size={31} ring="#1a503d" />
              </View>
            ))
          ) : (
            <AppText variant="small" style={{ color: '#d7e8df', fontSize: 12 }}>
              {t('people.noOne')}
            </AppText>
          )}
          {group.length > 3 ? (
            <View
              style={{
                marginLeft: -6,
                width: 31,
                height: 31,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: '#1a503d',
                backgroundColor: '#dcebdc',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AppText style={{ color: '#184836', fontSize: 11, fontWeight: '800' }}>
                +{group.length - 3}
              </AppText>
            </View>
          ) : null}
          <View style={{ flex: 1 }} />
          <Icon name="next" color="#c6decc" size={16} />
        </View>
      </Pressable>
    );
  };
  return (
    <HeroPanel round={25} stitch={STITCH} style={{ paddingTop: 21, paddingBottom: 19 }}>
      <View style={{ flexDirection: 'row' }}>
        {half(-1)}
        <View style={{ position: 'absolute', top: 0, bottom: 0, left: '50%' }}>
          <DashedLine vertical color="#ffffff45" />
        </View>
        {half(1)}
      </View>
    </HeroPanel>
  );
}

/** Balance card on the person (design .pSummary, warm when you owe). */
export function Summary({
  warm,
  label,
  amount,
  currency,
  children,
}: {
  warm?: boolean;
  label: string;
  amount?: string;
  currency: string;
  children?: ReactNode;
}) {
  const fg = warm ? '#863e24' : '#174936';
  return (
    <View
      style={{
        backgroundColor: warm ? '#ffebd5' : '#def0df',
        borderRadius: 24,
        paddingTop: 20,
        paddingBottom: 19,
        paddingHorizontal: 14,
        alignItems: 'center',
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 6,
          bottom: 6,
          left: 6,
          right: 6,
          borderWidth: 1.4,
          borderStyle: 'dashed',
          borderColor: `${fg}38`,
          borderRadius: 19,
        }}
      />
      <AppText variant="label" center style={{ color: fg, fontSize: 14 }}>
        {label}
      </AppText>
      {amount ? (
        <View style={{ marginTop: 4, marginBottom: 12, maxWidth: '100%' }}>
          <Amount text={amount} currency={currency} size={33} unit={17.5} color={fg} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

/** Cream pill on the summary card (design .pPay). */
export function PayButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
        height: 40,
        paddingHorizontal: 18,
        borderRadius: 25,
        backgroundColor: '#fffdf6',
        boxShadow: '0 2px 0 #17493622',
        ...sink(pressed),
      })}
    >
      <Icon name={icon} color="#174936" size={18} />
      <AppText variant="label" style={{ color: '#174936', fontSize: 13.5 }}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Two-way switch in a pill (design .pToggle: I gave / I received). */
export function Toggle2<K extends string>({
  items,
  value,
  label,
  onChange,
}: {
  items: readonly K[];
  value: K;
  label: (k: K) => string;
  onChange: (k: K) => void;
}) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      style={{
        flexDirection: 'row',
        padding: 4,
        borderRadius: 28,
        backgroundColor: colors.paper,
        marginTop: 19,
        marginBottom: 14,
      }}
    >
      {items.map((k) => {
        const on = k === value;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(k)}
            style={({ pressed }) => ({
              flex: 1,
              height: 35,
              borderRadius: 25,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.green : 'transparent',
              ...sink(pressed, 0.93),
            })}
          >
            <AppText variant="label" style={{ fontSize: 14, color: on ? colors.bg : colors.ink }}>
              {label(k)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Label / value line (design .pLine): muted label, bold value. */
export function Line({
  label,
  value,
  first,
  mark,
}: {
  label: string;
  value: string;
  first?: boolean;
  /** Before the value (a face). */
  mark?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 48,
        paddingVertical: 10,
      }}
    >
      {first ? null : <DashedLine color={colors.line} />}
      <AppText variant="small" style={{ fontSize: 13.5 }}>
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '64%' }}>
        {mark}
        <AppText variant="label" style={{ flexShrink: 1, textAlign: 'right', fontSize: 13.5 }}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

/** Big centred amount in a card, with an optional link under it (design .pMoney). */
export function AmountCard({
  label,
  value,
  onChange,
  link,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  link?: ReactNode;
  autoFocus?: boolean;
}) {
  const { lang } = useI18n();
  const { colors } = useTheme();
  const shown = groupDigits(value, lang); // the caller keeps the plain number text
  // Shrinks with the digits like the design's --valueSize.
  const size = Math.max(22, Math.min(32, Math.floor(452 / Math.max(1, shown.length + 4))));
  return (
    <View
      style={{
        borderRadius: 24,
        backgroundColor: colors.paper,
        boxShadow: CARD_SHADOW,
        paddingVertical: 18,
        paddingHorizontal: 16,
        marginTop: 12,
        marginBottom: 4,
        alignItems: 'center',
      }}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 6,
          bottom: 6,
          left: 6,
          right: 6,
          borderRadius: 19,
          borderWidth: 1.4,
          borderStyle: 'dashed',
          borderColor: colors.line,
        }}
      />
      <AppText variant="small" style={{ fontSize: 13, fontWeight: '600' }}>
        {label}
      </AppText>
      <Input
        accessibilityLabel={label}
        value={shown}
        onChangeText={(v) => onChange(ungroupDigits(v, lang))}
        placeholder="0"
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
        selectTextOnFocus
        autoFocus={autoFocus}
        style={{
          width: '100%',
          textAlign: 'center',
          fontSize: size,
          fontWeight: '800',
          letterSpacing: -1.3,
          color: colors.ink,
          paddingVertical: 4,
          fontVariant: ['tabular-nums'],
        }}
      />
      {link}
    </View>
  );
}

/** Two-column totals in one card (design .pStats). */
export function Stats({ items }: { items: { label: string; value: string }[] }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: colors.paper,
        borderRadius: 20,
        padding: 17,
        rowGap: 17,
        marginTop: 14,
      }}
    >
      {items.map((s) => (
        <View key={s.label} style={{ width: '50%', paddingRight: 7 }}>
          <AppText variant="small" style={{ fontSize: 12.5, marginBottom: 4 }}>
            {s.label}
          </AppText>
          <AppText variant="bodyStrong" style={{ fontSize: 15, fontVariant: ['tabular-nums'] }}>
            {s.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const ENTRY_LOOK: Record<EntryLabel, { icon: IconName; tint: Tint }> = {
  lent: { icon: 'outgoing', tint: 'gold' },
  borrowed: { icon: 'incoming', tint: 'mint' },
  repaidIn: { icon: 'incoming', tint: 'mint' },
  repaidOut: { icon: 'outgoing', tint: 'gold' },
  giftIn: { icon: 'gift', tint: 'lilac' },
  giftOut: { icon: 'gift', tint: 'lilac' },
  writeOff: { icon: 'edit', tint: 'stone' },
};

/** Names a person's entries by what they did, not by their note (design history()). */
export const personLook =
  (t: (k: TKey) => string): EntryLook =>
  (tx) => {
    const { label, sign } = personEntry(tx);
    return {
      ...ENTRY_LOOK[label],
      sign,
      title: t(`people.entry.${label}`),
      ...(sign ? {} : { via: t('people.noMoneyMoved') }),
    };
  };
