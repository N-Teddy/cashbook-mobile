import { type ReactNode, useState } from 'react';
import { SpotArt } from '@/art';
import { AppText, Button } from '@/components/ui';
import { isWeakPin } from '@/features/auth/rules';
import { useI18n } from '@/i18n';
import { PinScreen } from './ui';

/**
 * Choose a PIN, then type it again (design set/confirm, six/sixconfirm, mismatch, newpin/repeat).
 * 4 digits by default; "Use 6 digits" switches while choosing. A mismatch clears the dots and asks again.
 */
export function PinSetup({
  right,
  art,
  title,
  lead,
  lead6,
  confirmLead,
  onBack,
  onDone,
}: {
  /** Right side of the top bar, for the choosing and the confirming step. */
  right?: (confirming: boolean) => ReactNode;
  /** Small illustration above the title; its backdrop turns amber on a mismatch. */
  art?: 'lock' | 'finger';
  title: string;
  lead: string;
  lead6?: string;
  confirmLead: string;
  /** Leaves the screen (the confirm step goes back to choosing first). */
  onBack: () => void;
  /** Called with the confirmed PIN; resolve false to start over (e.g. the API refused it). */
  onDone: (pin: string) => Promise<boolean | undefined>;
}) {
  const { t } = useI18n();
  const [length, setLength] = useState(4);
  const [first, setFirst] = useState<string>();
  const [value, setValue] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [weak, setWeak] = useState(false);
  const [busy, setBusy] = useState(false);

  const change = async (v: string) => {
    if (busy) return;
    setValue(v);
    setMismatch(false);
    if (v) setWeak(false);
    if (v.length < length) return;
    if (!first) {
      if (isWeakPin(v)) {
        setWeak(true);
        setValue('');
        return;
      }
      setFirst(v);
      setValue('');
      return;
    }
    if (v !== first) {
      setMismatch(true);
      setValue('');
      return;
    }
    setBusy(true);
    const ok = await onDone(v);
    setBusy(false);
    if (ok === false) {
      setFirst(undefined);
      setValue('');
    }
  };

  const back = () => {
    if (!first) return onBack();
    setFirst(undefined);
    setValue('');
    setMismatch(false);
  };

  return (
    <PinScreen
      back={back}
      right={right?.(!!first)}
      top={art && <SpotArt name={art} size="tiny" sun={mismatch || weak} />}
      title={first ? t('setup.confirmPin') : title}
      lead={
        mismatch || weak ? (
          <AppText tone="warn">{t(weak ? 'setup.pinWeak' : 'setup.pinMismatch')}</AppText>
        ) : first ? (
          confirmLead
        ) : length === 6 && lead6 ? (
          lead6
        ) : (
          lead
        )
      }
      value={value}
      length={length}
      onChange={change}
      below={
        first ? null : (
          <Button
            kind="link"
            label={t(length === 4 ? 'setup.use6' : 'setup.use4')}
            onPress={() => {
              setLength(length === 4 ? 6 : 4);
              setValue('');
            }}
          />
        )
      }
      footer={<Button kind="link" label={t('setup.goBack')} onPress={back} />}
    />
  );
}
