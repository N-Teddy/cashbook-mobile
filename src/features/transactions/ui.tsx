import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { Transaction } from '@/api';
import { Icon, type IconName } from '@/components/icon';
import { AppText, Button, rowTint } from '@/components/ui';
import { type Tint, txLook } from '@/features/home';
import { Panel, Token } from '@/features/home/ui';
import { LabelMark, Trail } from '@/features/labels/ui';
import { useI18n } from '@/i18n';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';
import { filterNames, NO_FILTER, setLedgerFilter, useLedgerFilter } from './index';

/** One entry in a boxed list (design .pRow): token, title, small line, signed amount. */
export function EntryRow({
  icon,
  tint,
  title,
  sub,
  value,
  positive,
  first,
  dim,
  tokenSize = 39,
  mark,
  trail,
  top,
  onPress,
}: {
  icon: IconName;
  tint: Tint;
  title: string;
  sub: string;
  value: string;
  positive?: boolean;
  first?: boolean;
  dim?: boolean;
  tokenSize?: number;
  /** Shown in place of the token (a category's mark). */
  mark?: ReactNode;
  /** More lines under the name (category, tags). */
  trail?: ReactNode;
  /** Align to the top: the row is tall because of its tags (design .pRow:has(.txMini)). */
  top?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 67,
        paddingVertical: top ? 14 : 10,
        flexDirection: 'row',
        alignItems: top ? 'flex-start' : 'center',
        gap: 12,
        borderTopWidth: first ? 0 : 1,
        borderColor: colors.line,
        opacity: dim ? 0.5 : 1,
        ...rowTint(pressed),
      })}
    >
      {mark ?? <Token icon={icon} tint={tint} size={tokenSize} />}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14.5 }}>
          {title}
        </AppText>
        <AppText variant="small" numberOfLines={1} style={{ fontSize: 12.5, marginTop: 2 }}>
          {sub}
        </AppText>
        {trail}
      </View>
      <AppText
        variant="bodyStrong"
        tone={positive ? 'credit' : 'ink'}
        style={{ fontSize: 14, fontVariant: ['tabular-nums'] }}
      >
        {value}
      </AppText>
    </Pressable>
  );
}

/** Entries of any type in one box (design txHistory rows): date and account under the name. */
export function EntryRows({
  items,
  hidden,
  onPress,
  selected,
}: {
  items: Transaction[];
  hidden: boolean;
  onPress: (tx: Transaction) => void;
  /** Select mode: a check in place of the token, and the entry's collection in its line. */
  selected?: (tx: Transaction) => boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <Panel style={{ paddingHorizontal: 15, borderRadius: 22 }}>
      {items.map((tx, i) => {
        const look = txLook(tx, t);
        return (
          <EntryRow
            key={tx.id}
            first={i === 0}
            icon={look.icon}
            tint={look.tint}
            title={look.title || t('tx.entry')}
            sub={[
              tx.isReversed ? t('accounts.reversed') : null,
              formatDate(tx.date, lang, 'short'),
              tx.account?.name,
              selected ? tx.collection?.name : null,
            ]
              .filter(Boolean)
              .join(' · ')}
            value={formatMoney(Math.abs(Number(tx.amount)) * (look.sign || 1), tx.currency, lang, {
              hidden,
              signed: look.sign !== 0,
            })}
            positive={look.sign > 0}
            dim={tx.isReversed}
            mark={
              selected ? (
                <Check on={selected(tx)} />
              ) : tx.category ? (
                <LabelMark item={tx.category} size={39} />
              ) : undefined
            }
            trail={<Trail category={tx.category} tags={tx.tags} />}
            top={!!tx.tags?.length}
            onPress={() => onPress(tx)}
          />
        );
      })}
    </Panel>
  );
}

function Check({ on }: { on: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      style={{
        width: 39,
        height: 39,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: 13,
          borderWidth: 2,
          borderColor: on ? colors.green : colors.line,
          backgroundColor: on ? colors.green : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {on ? <Icon name="check" color="#ffffff" size={15} /> : null}
      </View>
    </View>
  );
}

/** Centred head of a review, receipt or details screen (design .fReceipt): mark, name, amount. */
export function Receipt({
  icon,
  tint,
  title,
  amount,
  positive,
  note,
  done,
  mark,
  sub,
}: {
  icon: IconName;
  tint: Tint;
  /** Shown in place of the token (the entry's category). */
  mark?: ReactNode;
  title: string;
  amount: string;
  positive?: boolean;
  /** A short line under the amount (for example "Reversed"). */
  note?: string;
  /** The saved state: a round check badge with more air around it. */
  done?: boolean;
  /** A plain grey line under the amount (a template's kind). */
  sub?: string;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 9, paddingTop: 14, paddingBottom: 24 }}>
      {done ? (
        <View style={{ marginTop: 24, marginBottom: 7 }}>
          <Token icon="check" tint="mint" size={84} iconSize={40} round />
        </View>
      ) : (
        (mark ?? <Token icon={icon} tint={tint} size={62} iconSize={30} />)
      )}
      <AppText variant="heading" center style={{ fontSize: 22 }}>
        {title}
      </AppText>
      <AppText
        variant="display"
        center
        numberOfLines={1}
        adjustsFontSizeToFit
        tone={positive ? 'credit' : 'ink'}
        style={{ fontSize: 34, lineHeight: 44, fontVariant: ['tabular-nums'] }}
      >
        {amount}
      </AppText>
      {note ? (
        <AppText variant="label" tone="warn">
          {note}
        </AppText>
      ) : null}
      {sub ? <AppText variant="small">{sub}</AppText> : null}
    </View>
  );
}

/** What a list is narrowed by, opening the filter page (design .txFilter). `list`: whose filter. */
export function FilterPill({ list }: { list?: string }) {
  const { t } = useI18n();
  const { colors } = useTheme();
  const names = filterNames(
    useLedgerFilter(list),
    t('labels.filter.uncategorized'),
    t('labels.filter.noTags'),
  );
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        marginTop: 9,
        marginBottom: 13,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('labels.filter.title')}
        onPress={() =>
          router.push({ pathname: '/transactions/filter', params: list ? { list } : {} })
        }
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          flexShrink: 1,
          gap: 6,
          minHeight: 36,
          paddingVertical: 8,
          paddingHorizontal: 12,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: pressed ? colors.pressedBorder : colors.line,
          backgroundColor: pressed ? colors.pressedBg : colors.paper,
        })}
      >
        <Icon name="sliders" color={colors.link} size={16} />
        <AppText variant="link" style={{ fontSize: 13, flexShrink: 1, color: colors.link }}>
          {names.join(' · ') || t('labels.filter.pill')}
        </AppText>
      </Pressable>
      {names.length ? (
        <Button
          kind="link"
          label={t('labels.filter.clear')}
          onPress={() => setLedgerFilter(NO_FILTER, list)}
        />
      ) : null}
    </View>
  );
}
