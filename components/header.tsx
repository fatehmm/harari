'use client';

import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase-client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function Header() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange(async () => {
      const { data } = await supabase.auth.getUser();
      setEmail(data.user?.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = '/auth';
  }

  return (
    <header className='w-full border-b border-black/10 dark:border-white/15'>
      <div className='max-w-5xl mx-auto px-4 h-14 flex items-center justify-between'>
        <Link href='/' className='font-semibold'>
          Ethics Decision Simulator
        </Link>
        <nav className='flex items-center gap-3'>
          <Link href='/cases' className='text-sm hover:underline'>
            Cases
          </Link>
          <Link href='/dashboard' className='text-sm hover:underline'>
            Dashboard
          </Link>
          {email ? (
            <div className='flex items-center gap-2'>
              <span className='text-sm text-neutral-600 dark:text-neutral-300'>{email}</span>
              <Button variant='outline' size='sm' onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <Button size='sm' onClick={() => (window.location.href = '/auth')}>
              Sign in
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
