'use client';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getCases } from '@/lib/queries';
import { supabase } from '@/lib/supabase-client';
import type { Case } from '@/lib/types';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function CasesPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        window.location.href = '/auth';
      }
    });
    getCases()
      .then((c) => setCases(c))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className='px-4 py-10'>
      <Header />
      <h1 className='text-2xl font-semibold mt-6 mb-4'>Cases</h1>
      {loading ? (
        <p className='text-sm text-neutral-600 dark:text-neutral-300'>Loading...</p>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {cases.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <h2 className='font-medium'>{c.title}</h2>
              </CardHeader>
              <CardContent>
                <p className='text-sm text-neutral-700 dark:text-neutral-300 mb-4 line-clamp-3'>
                  {c.description}
                </p>
                <Link href={`/case/${c.id}`}>
                  <Button size='sm'>Start Case</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
