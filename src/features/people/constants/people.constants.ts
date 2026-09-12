export const PEOPLE_TABS = [
  { key: 'all', label: 'All People' },
  { key: 'owes_me', label: 'Owes Me' },
  { key: 'i_owe', label: 'I Owe' },
] as const;

export type PeopleTabKey = (typeof PEOPLE_TABS)[number]['key'];
