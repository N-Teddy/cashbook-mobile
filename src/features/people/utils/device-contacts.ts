import * as Contacts from 'expo-contacts/legacy';
import type { DeviceContactItem } from '@/features/people/types/people.types';

export async function requestAndFetchDeviceContacts(): Promise<{
  granted: boolean;
  contacts: DeviceContactItem[];
}> {
  try {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== 'granted') {
      return { granted: false, contacts: [] };
    }

    const { data } = await Contacts.getContactsAsync({
      fields: [
        Contacts.Fields.Name,
        Contacts.Fields.PhoneNumbers,
        Contacts.Fields.Emails,
        Contacts.Fields.Image,
      ],
      sort: Contacts.SortTypes.FirstName,
    });

    const formatted: DeviceContactItem[] = [];

    for (const c of data) {
      const name = c.name?.trim() || `${c.firstName || ''} ${c.lastName || ''}`.trim();
      if (!name) continue;

      const phoneNumber = c.phoneNumbers?.[0]?.number;
      const email = c.emails?.[0]?.email;
      const imageUri = c.image?.uri;

      formatted.push({
        id: c.id,
        name,
        phoneNumber,
        email,
        imageUri,
      });
    }

    return { granted: true, contacts: formatted };
  } catch (error) {
    console.warn('Error fetching device contacts:', error);
    return { granted: false, contacts: [] };
  }
}
