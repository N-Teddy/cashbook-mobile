import { Heading, Screen, TopBar } from '@/components/ui';

// Placeholder until this flow is built from cashbook-design.
export default function Welcome() {
  return (
    <Screen>
      <TopBar />
      <Heading title="Welcome" lead="Signed out: sign-in and sign-up screens go here." />
    </Screen>
  );
}
