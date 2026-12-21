import { router } from 'expo-router';
import { Linking } from 'react-native';
import { Notice } from '@/components/ui';
import { SUPPORT } from '@/features/help';
import { HelpRow, Intro, Rows } from '@/features/help/ui';
import { Desk } from '@/features/home/desk';
import { showToast } from '@/feedback';
import { useI18n } from '@/i18n';

/** Contact support (design hpContact): email and WhatsApp, or the feedback form when neither is set. */
export default function Contact() {
  const { t } = useI18n();
  const { email, whatsapp } = SUPPORT;
  const open = (url: string, to: string) =>
    Linking.openURL(url).catch(() => showToast(t('help.contact.cannotOpen', { to }), 'error'));
  const ways = [
    email ? (
      <HelpRow
        key="email"
        icon="mail"
        tint="sky"
        title={t('help.contact.email')}
        text={email}
        onPress={() => open(`mailto:${email}`, email)}
      />
    ) : null,
    whatsapp ? (
      <HelpRow
        key="whatsapp"
        icon="mobile"
        tint="mint"
        title={t('help.contact.whatsapp')}
        text={whatsapp}
        onPress={() => open(`https://wa.me/${whatsapp.replace(/\D/g, '')}`, whatsapp)}
      />
    ) : null,
  ].filter(Boolean);
  return (
    <Desk title="" onBack={() => router.back()}>
      <Intro art="chat" title={t('help.contact.title')} text={t('help.contact.text')} />
      <Rows>
        {ways.length
          ? ways
          : [
              <HelpRow
                key="form"
                icon="mail"
                tint="sky"
                title={t('help.contact.form')}
                onPress={() => router.push('/feedback')}
              />,
            ]}
      </Rows>
      <Notice text={t('help.contact.safe')} />
    </Desk>
  );
}
