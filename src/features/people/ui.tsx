import type { ReactNode } from 'react';
import { Image, Pressable, TextInput, View } from 'react-native';
import type { Person, Transaction } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, BottomSheet, Button } from '@/components/ui';
import { MoneyCard } from '@/features/accounts/ui';
import type { Tint } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { type TKey, useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { directionOf, type EntryLabel, initials, type Kind, personEntry } from './index';

/** Photo, or initials on the design's sage disc (design .pFace / .pLetters). */
export function PersonAvatar({
  person,
  size = 45,
  ring,
}: {
  person: Pick<Person, 'name' | 'image'>;
  size?: number;
  /** Outline colour, for overlapping faces (design .pStack / .pArt). */
  ring?: string;
}) {
  const { colors } = useTheme();
  const c = colors.tints.stone;
  const frame = {
    width: size,
    height: size,
    borderRadius: size / 2,
    ...(ring ? { borderWidth: 2, borderColor: ring } : {}),
  };
  if (person.image) return <Image source={{ uri: person.image }} style={frame} />;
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
export function Identity({ person, size = 45 }: { person: Person; size?: number }) {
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
  const { colors } = useTheme();
  const net = person.netBalance ?? 0;
  const dir = directionOf(net);
  const tone = dir === 'owed' ? 'credit' : dir === 'owing' ? 'debit' : 'muted';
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
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Identity person={person} />
      {person.archivedAt ? (
        <Icon name="next" color={colors.muted} size={17} />
      ) : !person.transactionCount ? (
        <AppText variant="small" style={{ fontSize: 11.5 }}>
          {t('people.noEntries')}
        </AppText>
      ) : (
        <View style={{ alignItems: 'flex-end', maxWidth: '45%' }}>
          {net ? (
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
          <AppText variant="small" tone={tone} style={{ fontSize: 11.5, fontWeight: '600' }}>
            {t(DIRECTION_KEY[dir])}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

/** Sheet choice with a tinted token, a description and a chevron (design .pOption). */
export function PersonOption({
  icon,
  tint,
  label,
  desc,
  onPress,
  danger,
  first,
}: {
  icon: IconName;
  tint: Tint;
  label: string;
  desc?: string;
  onPress: () => void;
  danger?: boolean;
  first?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={desc}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 75,
        paddingVertical: 11,
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
        backgroundColor: pressed ? colors.pressedBg : 'transparent',
      })}
    >
      <Token icon={icon} tint={tint} size={46} iconSize={22} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" tone={danger ? 'debit' : 'ink'} style={{ fontSize: 14.5 }}>
          {label}
        </AppText>
        {desc ? (
          <AppText variant="small" style={{ fontSize: 12, marginTop: 3 }}>
            {desc}
          </AppText>
        ) : null}
      </View>
      <Icon name="next" color={colors.muted} size={17} />
    </Pressable>
  );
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
}) {
  const { t } = useI18n();
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={{ alignItems: 'center', marginTop: 2, marginBottom: 15 }}>
        <Token icon={icon} tint={tint} size={60} iconSize={28} />
      </View>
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
        <Button kind="link" label={t('common.cancel')} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

/** Three overlapping faces, the middle one larger (design .pArt). */
export function FacesArt() {
  const { colors } = useTheme();
  const tilt = (deg: number) => ({ transform: [{ rotate: `${deg}deg` }] });
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 18,
        marginBottom: 32,
      }}
    >
      <View style={tilt(-12)}>
        <PersonAvatar person={{ name: 'D E', image: null }} size={78} />
      </View>
      <View style={{ marginHorizontal: -12, zIndex: 1, transform: [{ translateY: -12 }] }}>
        <View style={{ borderRadius: 55, borderWidth: 5, borderColor: colors.bg }}>
          <View
            style={{
              width: 99,
              height: 99,
              borderRadius: 50,
              backgroundColor: colors.tints.mint.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="user" color={colors.tints.mint.fg} size={46} />
          </View>
        </View>
      </View>
      <View style={tilt(12)}>
        <PersonAvatar person={{ name: 'C M', image: null }} size={78} />
      </View>
    </View>
  );
}

/** You owe | People owe you on the dark card, with the first faces (design .pTotals / .pHalf). */
export function Totals({
  people,
  money,
  onPress,
}: {
  people: Person[];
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
          opacity: pressed ? 0.75 : 1,
          ...(sign > 0
            ? { borderLeftWidth: 1, borderColor: '#ffffff45', paddingLeft: 18 }
            : { paddingRight: 17 }),
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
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
        <AppText
          variant="display"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          style={{ color: '#ffffff', fontSize: 24, lineHeight: 32, marginTop: 7, marginBottom: 14 }}
        >
          {money(total)}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 31 }}>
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
    <MoneyCard>
      <View style={{ flexDirection: 'row' }}>
        {half(-1)}
        {half(1)}
      </View>
    </MoneyCard>
  );
}

/** Balance card on the person (design .pSummary, warm when you owe). */
export function Summary({
  warm,
  label,
  amount,
  children,
}: {
  warm?: boolean;
  label: string;
  amount?: string;
  children?: ReactNode;
}) {
  const fg = warm ? '#863e24' : '#174936';
  return (
    <View
      style={{
        backgroundColor: warm ? '#ffebd5' : '#def0df',
        borderRadius: 23,
        paddingVertical: 18,
        paddingHorizontal: 14,
        alignItems: 'center',
      }}
    >
      <AppText variant="label" style={{ color: fg, fontSize: 14 }}>
        {label}
      </AppText>
      {amount ? (
        <AppText
          variant="display"
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.4}
          style={{ color: fg, fontSize: 33, lineHeight: 42, marginTop: 6, marginBottom: 13 }}
        >
          {amount}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

/** White pill on the summary card (design .pPay). */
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
        backgroundColor: pressed ? '#ffffffaa' : '#ffffffda',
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
            style={{
              flex: 1,
              height: 35,
              borderRadius: 25,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: on ? colors.green : 'transparent',
            }}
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
export function Line({ label, value, first }: { label: string; value: string; first?: boolean }) {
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
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
      }}
    >
      <AppText variant="small" style={{ fontSize: 13.5 }}>
        {label}
      </AppText>
      <AppText variant="label" style={{ maxWidth: '64%', textAlign: 'right', fontSize: 13.5 }}>
        {value}
      </AppText>
    </View>
  );
}

/** Big centred amount in a card, with an optional link under it (design .pMoney). */
export function AmountCard({
  label,
  value,
  onChange,
  link,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  link?: ReactNode;
}) {
  const { colors } = useTheme();
  // Thousands grouped as in the design (15,000); the caller keeps the plain number text.
  const [whole, fraction] = value.split('.');
  const shown = whole
    ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction !== undefined ? `.${fraction}` : '')
    : value;
  // Shrinks with the digits like the design's --valueSize.
  const size = Math.max(22, Math.min(32, Math.floor(452 / Math.max(1, shown.length + 4))));
  return (
    <View
      style={{
        borderRadius: 21,
        backgroundColor: colors.paper,
        borderWidth: 1,
        borderColor: colors.line,
        padding: 16,
        marginTop: 6,
        marginBottom: 4,
        alignItems: 'center',
      }}
    >
      <AppText variant="small" style={{ fontSize: 13, fontWeight: '600' }}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        value={shown}
        onChangeText={(v) => onChange(v.replace(/,/g, ''))}
        placeholder="0"
        placeholderTextColor={colors.muted}
        keyboardType="decimal-pad"
        selectTextOnFocus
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

/** Loans, repayments and gifts with one person (design history()). */
export function PersonEntries({
  items,
  hidden,
  onPress,
}: {
  items: Transaction[];
  hidden: boolean;
  onPress: (tx: Transaction) => void;
}) {
  const { t, lang } = useI18n();
  const { colors } = useTheme();
  return (
    <Panel style={{ paddingHorizontal: 15 }}>
      {items.map((tx, i) => {
        const { label, sign } = personEntry(tx);
        const look = ENTRY_LOOK[label];
        const value = Math.abs(Number(tx.amount));
        return (
          <Pressable
            key={tx.id}
            accessibilityRole="button"
            onPress={() => onPress(tx)}
            style={({ pressed }) => ({
              minHeight: 67,
              paddingVertical: 10,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              borderTopWidth: i ? 1 : 0,
              borderColor: colors.line,
              opacity: pressed ? 0.7 : tx.isReversed ? 0.5 : 1,
            })}
          >
            <Token icon={look.icon} tint={look.tint} size={42} />
            <View style={{ flex: 1 }}>
              <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
                {t(`people.entry.${label}`)}
              </AppText>
              <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
                {[
                  tx.isReversed ? t('accounts.reversed') : null,
                  formatDate(tx.date, lang, 'short'),
                  label === 'writeOff' ? t('people.noMoneyMoved') : tx.account?.name,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </AppText>
            </View>
            <AppText
              variant="bodyStrong"
              tone={sign > 0 ? 'credit' : 'ink'}
              style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}
            >
              {formatMoney(value * (sign || 1), tx.currency, lang, { hidden, signed: sign !== 0 })}
            </AppText>
          </Pressable>
        );
      })}
    </Panel>
  );
}
