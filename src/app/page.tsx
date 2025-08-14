import Browser from '@/components/browser';
import { redirect } from 'next/navigation';

export default function Home({ searchParams }: { searchParams: { url?: string } }) {
  if (searchParams.url) {
    redirect(searchParams.url);
  }
  return <Browser />;
}
