import { router, useLocalSearchParams } from 'expo-router';
import { api } from '@/api';
import { ListOutline } from '@/components/ui';
import { goalOf, useFund } from '@/features/funds';
import { TargetForm } from '@/features/funds/target';
import { Desk } from '@/features/home/desk';
import { useActiveProfile } from '@/features/profiles';
import { useSubmit } from '@/feedback';

/** Savings target of an existing fund, from its options (design fEditGoal). */
export default function FundTarget() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { fund } = useFund(id);
  const { profile } = useActiveProfile();
  const { submit, busy } = useSubmit();
  if (!fund)
    return (
      // No title yet: whether a target is set or edited is not known before the fund is.
      <Desk title="" onBack={() => router.back()}>
        <ListOutline />
      </Desk>
    );
  const save = async (goalAmount: number | null, goalDate: string | null) => {
    const r = await submit(() =>
      api.patch('/funds/{id}', { params: { id }, body: { goalAmount, goalDate } }),
    );
    if (r.ok) router.back();
  };
  return (
    <TargetForm
      fund={fund}
      goal={goalOf(fund)}
      date={fund.goalDate}
      currency={profile?.currency ?? ''}
      busy={busy}
      onBack={() => router.back()}
      onSave={save}
      onRemove={goalOf(fund) ? () => save(null, null) : undefined}
    />
  );
}
