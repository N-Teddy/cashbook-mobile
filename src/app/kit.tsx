import { useState } from 'react';
import { View } from 'react-native';
import { api } from '@/api';
import { AccountArt, FundArt, SceneArt } from '@/art';
import { Icon } from '@/components/icon';
import { ICON_PATHS, type IconName } from '@/components/icon-paths';
import { LogoMark } from '@/components/logo';
import {
  AmountInput,
  AppText,
  BottomSheet,
  Button,
  CodeInput,
  EmptyState,
  Heading,
  ListRow,
  Notice,
  PickerSheet,
  PinDots,
  PinPad,
  Screen,
  SearchField,
  TextField,
  Tile,
  Toggle,
  TopBar,
} from '@/components/ui';
import { showToast, useSubmit } from '@/feedback';
import { biometricsAvailable, listContacts, pickPhoto, recallPin, rememberPin } from '@/lib/device';
import { formatDate, formatMoney } from '@/lib/format';
import { useTheme } from '@/theme';

// Development-only gallery of the base components (open /kit). Not linked from the app.
const COUNTRIES = [
  { code: 'CM', name: 'Cameroon', currency: 'XAF' },
  { code: 'FR', name: 'France', currency: 'EUR' },
  { code: 'NG', name: 'Nigeria', currency: 'NGN' },
];

export default function Kit() {
  const { colors, scheme, setAppearance } = useTheme();
  const [pin, setPin] = useState('');
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const [on, setOn] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [picker, setPicker] = useState(false);
  const [country, setCountry] = useState('CM');
  const { submit, busy, fieldError } = useSubmit();
  const [device, setDevice] = useState('device: idle');
  return (
    <Screen footer={<Button label="Primary action" icon="check" />}>
      <TopBar
        back
        right={
          <Toggle
            label="Night"
            value={scheme === 'dark'}
            onChange={(v) => setAppearance(v ? 'dark' : 'light')}
          />
        }
      />
      <Heading
        title="Component kit"
        lead="Every base component in the design's light and night themes."
      />
      <SceneArt scene={0} width={300} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 }}>
        {(Object.keys(ICON_PATHS) as IconName[]).map((n) => (
          <Icon key={n} name={n} color={colors.ink} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, alignItems: 'center' }}>
        <LogoMark size={40} />
        <AccountArt name="mobile" />
        <FundArt name="travel" />
        <Tile icon="wallet" />
        <Tile icon="warn" shade="tileWarm" />
        <Tile icon="user" shade="tileBlue" round />
      </View>
      <TextField
        label="Email"
        placeholder="you@example.com"
        icon="mail"
        hint="We send a code to this address."
        error={fieldError('email')}
      />
      <TextField label="Password" password error="Use at least 8 characters." />
      <View style={{ marginTop: 16 }}>
        <SearchField placeholder="Search" />
      </View>
      <ListRow
        title="MTN MoMo"
        subtitle="Mobile money · 125,000 XAF"
        leading={<AccountArt name="mobile" />}
        onPress={() => {}}
      />
      <ListRow
        title="Notifications"
        leading={<Tile icon="gear" shade="tilePlain" />}
        trailing={<Toggle label="Notifications" value={on} onChange={setOn} />}
      />
      <Notice text="Your PIN never leaves this phone." />
      <Notice kind="error" text="That code has expired. Request a new one." />
      <AmountInput
        autoFocus={false}
        label="Amount"
        value={amount}
        onChange={setAmount}
        currency="XAF"
        decimals={0}
        tone="debit"
      />
      <CodeInput autoFocus={false} label="Verification code" value={code} onChange={setCode} />
      <PinDots length={4} filled={pin.length} />
      <PinPad value={pin} length={4} onChange={setPin} onBiometric={() => setPin('')} />
      <EmptyState
        icon="people"
        title="No people yet"
        text="Add someone to track what you lend and borrow."
        action={<Button kind="secondary" label="Add a person" icon="addFriend" />}
      />
      <View style={{ gap: 14, marginTop: 14 }}>
        <Button
          label="Send an invalid login"
          loading={busy}
          onPress={() =>
            submit(() =>
              api.post('/auth/login', { body: { email: 'bad', password: '' }, auth: false }),
            )
          }
        />
        <Button
          kind="secondary"
          label="Show a toast"
          onPress={() => showToast('Account created')}
        />
        <Button kind="secondary" label="Open sheet" onPress={() => setSheet(true)} />
        <Button
          kind="secondary"
          label="Pick a contact"
          onPress={async () => setDevice(`device: ${(await listContacts())?.length} contacts`)}
        />
        <Button
          kind="secondary"
          label="Pick a photo"
          onPress={async () =>
            setDevice(
              `device: ${(await pickPhoto('library', { square: true }))?.mimeType ?? 'none'}`,
            )
          }
        />
        <Button
          kind="secondary"
          label="Biometric unlock"
          onPress={async () => {
            if (!(await biometricsAvailable())) return setDevice('device: no biometrics');
            const saved = await rememberPin('kit', '1234');
            setDevice(`device: saved=${saved} recalled=${await recallPin('kit')}`);
          }}
        />
        <AppText variant="small">{device}</AppText>
        <Button kind="outline" label={`Country: ${country}`} onPress={() => setPicker(true)} />
        <Button kind="link" label="A link action" />
        <Button label="Loading" loading />
      </View>
      {(['en', 'fr'] as const).map((l) => (
        <AppText key={l} variant="small" style={{ marginTop: 14 }}>
          {`fmt-${l}: ${formatMoney('125000.000', 'XAF', l)} | ${formatMoney(-1234.5, 'TND', l, { signed: true })} | ${formatDate('2026-12-17', l, 'short')} | ${formatDate('2026-12-17', l, 'full')} | ${formatDate('2026-12-17T14:05:00', l, 'time')}`}
        </AppText>
      ))}
      <AppText variant="small" style={{ marginTop: 14 }}>
        Small print in the muted tone.
      </AppText>
      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Bottom sheet">
        <AppText center>Tap outside or press back to close.</AppText>
        <View style={{ marginTop: 20 }}>
          <Button label="Done" onPress={() => setSheet(false)} />
        </View>
      </BottomSheet>
      <PickerSheet
        visible={picker}
        onClose={() => setPicker(false)}
        title="Choose your country"
        items={COUNTRIES}
        keyOf={(c) => c.code}
        labelOf={(c) => c.name}
        subtitleOf={(c) => c.currency}
        selected={country}
        onPick={(c) => setCountry(c.code)}
      />
    </Screen>
  );
}
