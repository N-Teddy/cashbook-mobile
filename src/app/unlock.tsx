import { Heading, Screen, TopBar } from '@/components/ui';

// Placeholder until this flow is built from cashbook-design.
export default function Unlock() {
  return (
    <Screen>
      <TopBar />
      <Heading
        title="Enter your PIN"
        lead="The active profile is locked: the PIN screen goes here."
      />
    </Screen>
  );
}
