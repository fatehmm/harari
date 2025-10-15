import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <div className='px-4 py-16'>
      <Header />
      <main className='mt-10'>
        <h1 className='text-4xl font-semibold tracking-tight'>Ethics Decision Simulator</h1>
        <p className='mt-3 text-neutral-600 dark:text-neutral-300 max-w-2xl'>
          Make decisions in realistic corporate dilemmas. See how your ethical profile evolves.
        </p>
        <div className='mt-8'>
          <Link href='/cases'>
            <Button size='lg'>Start Simulation</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
