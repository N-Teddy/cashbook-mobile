import { type ReactNode, useState } from 'react';
import { AppText, Button } from '@/components/ui';
import { useI18n } from '@/i18n';
import { PinScreen } from './ui';

/**
 * Choose a PIN, then type it again (design set/confirm, six/sixconfirm, mismatch, newpin/repeat).
 * 4 digits by default; "Use 6 digits" switches while choosing. A mismatch clears the dots and asks again.
 */
export function PinSetup({
  right,
  title,
  lead,
  lead6,
  confirmLead,
  onBack,
  onDone,
}: {
  right?: ReactNode;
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
  const [busy, setBusy] = useState(false);

  const change = async (v: string) => {
    if (busy) return;
    setValue(v);
    setMismatch(false);
    if (v.length < length) return;
    if (!first) {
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
      right={right}
      title={first ? t('setup.confirmPin') : title}
      lead={
        mismatch ? (
          <AppText tone="warn">{t('setup.pinMismatch')}</AppText>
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
