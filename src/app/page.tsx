import { yearlyAvailable } from '@/lib/stripe';
import { LandingPage } from '@/components/setdrop/LandingPage';

export default function Home() {
  return <LandingPage yearly={yearlyAvailable()} />;
}
