import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Linking, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icon';
import { AppText, Button, EmptyState, ListOutline, SearchField } from '@/components/ui';
import { FlowHead } from '@/features/home/desk';
import { type Loan, reopenLoan } from '@/features/home/quick-add';
import { samePhone, usePeople } from '@/features/people';
import { Identity } from '@/features/people/ui';
import { DashedLine } from '@/features/profiles/ui';
import { report } from '@/feedback';
import { useI18n } from '@/i18n';
import { listContacts, type PhoneContact } from '@/lib/device';
import { radius, useTheme } from '@/theme';

/** Choose one or more people from the phone (design pContacts), then review each one. */
export default function ChooseContacts() {
  // `next`: opened from the + sheet, which goes on to the loan once the person is saved.
  const { next } = useLocalSearchParams<{ next?: Loan }>();
  const { t } = useI18n();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { people } = usePeople(true);
  const [contacts, setContacts] = useState<PhoneContact[] | null>();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    listContacts().then(setContacts, (e) => {
      report(e);
      setContacts([]);
    });
  }, []);

  const added = (c: PhoneContact) => !!people?.some((p) => samePhone(p.phone, c.phone));
  const q = query.trim().toLocaleLowerCase();
  const shown = contacts?.filter((c) => c.name.toLocaleLowerCase().includes(q)) ?? [];
  // Someone saved a moment ago is no longer to be added.
  const chosen = contacts?.filter((c) => picked.includes(c.id) && !added(c)) ?? [];
  const bottom = insets.bottom + 18;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 8 }}>
      <FlatList
        overScrollMode="always"
        data={shown}
        keyExtractor={(c) => c.id}
        extraData={[picked, people]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottom + 82 }}
        ListHeaderComponent={
          <View style={{ paddingBottom: 13 }}>
            <FlowHead
              title={t('people.chooseTitle')}
              steps={['people.stepChoose', 'people.stepReview']}
              n={1}
              onBack={() => {
                router.back();
                if (next) reopenLoan(next);
              }}
            />
            <AppText style={{ marginBottom: 14 }}>{t('people.contactsText')}</AppText>
            {contacts?.length ? (
              <SearchField
                value={query}
                onChangeText={setQuery}
                placeholder={t('people.searchContacts')}
              />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          contacts === undefined ? (
            <ListOutline />
          ) : contacts === null ? (
            <EmptyState
              icon="lock"
              title={t('people.contactsOff')}
              text={t('people.contactsOffText')}
              action={
                <View style={{ gap: 6 }}>
                  <Button label={t('people.openSettings')} onPress={() => Linking.openSettings()} />
                  <Button
                    kind="link"
                    label={t('people.manualInstead')}
                    onPress={() =>
                      router.replace({ pathname: '/people/form', params: next ? { next } : {} })
                    }
                  />
                </View>
              }
            />
          ) : (
            <EmptyState art="lens" title={t('people.noContacts')} />
          )
        }
        renderItem={({ item, index }) => {
          const done = added(item);
          const on = picked.includes(item.id) && !done;
          const last = index === shown.length - 1;
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on, disabled: done }}
              disabled={done}
              onPress={() =>
                setPicked(on ? picked.filter((x) => x !== item.id) : [...picked, item.id])
              }
              // The rows of one card, each bringing its share of the border.
              style={({ pressed }) => ({
                paddingHorizontal: 15,
                backgroundColor: pressed ? colors.pressedBg : colors.paper,
                borderColor: colors.line,
                borderLeftWidth: 1,
                borderRightWidth: 1,
                borderTopWidth: index ? 0 : 1,
                borderBottomWidth: last ? 1 : 0,
                borderTopLeftRadius: index ? 0 : 22,
                borderTopRightRadius: index ? 0 : 22,
                borderBottomLeftRadius: last ? 22 : 0,
                borderBottomRightRadius: last ? 22 : 0,
              })}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 67,
                  paddingVertical: 10,
                }}
              >
                {index ? <DashedLine color={colors.line} /> : null}
                <Identity person={{ ...item, relationship: null }} />
                {done ? (
                  <AppText variant="small" style={{ fontSize: 12.5 }}>
                    {t('people.added')}
                  </AppText>
                ) : (
                  <View
                    style={{
                      width: 23,
                      height: 23,
                      borderRadius: 12,
                      borderWidth: 1.5,
                      borderColor: on ? colors.green : colors.line,
                      backgroundColor: on ? colors.green : 'transparent',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {on ? <Icon name="check" color={colors.bg} size={15} /> : null}
                  </View>
                )}
              </View>
            </Pressable>
          );
        }}
      />
      {contacts?.length ? (
        <View
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom,
            borderRadius: radius.button,
            backgroundColor: colors.bg, // a disabled button is see-through
            boxShadow: '0 8px 18px #0d392e30',
          }}
        >
          <Button
            label={
              chosen.length
                ? t('people.reviewSelected', { n: chosen.length })
                : t('people.reviewSelection')
            }
            disabled={!chosen.length}
            onPress={() =>
              router.push({
                pathname: '/people/form',
                params: { contacts: JSON.stringify(chosen), ...(next ? { next } : {}) },
              })
            }
          />
        </View>
      ) : null}
    </View>
  );
}
