'use client';

import { Header } from '@/components/header';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getUserAverageScore, getUserDecisions } from '@/lib/queries';
import { supabase } from '@/lib/supabase-client';
import type { UserDecision } from '@/lib/types';
import { useEffect, useMemo, useState } from 'react';

export default function DashboardPage() {
  const [avg, setAvg] = useState(0);
  const [items, setItems] = useState<UserDecision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        window.location.href = '/auth';
        return;
      }
      const [d, a] = await Promise.all([
        getUserDecisions(data.user.id, 5),
        getUserAverageScore(data.user.id),
      ]);
      setItems(d as unknown as UserDecision[]);
      setAvg(a);
      setLoading(false);
    })();
  }, []);

  const chartBars = useMemo(
    () =>
      items
        .slice()
        .reverse()
        .map((d, i) => ({ i, score: d.score })),
    [items]
  );

  return (
    <div className='px-4 py-10'>
      <Header />
      <h1 className='text-2xl font-semibold mt-6 mb-4'>Dashboard</h1>
      {loading ? (
        <p className='text-sm text-neutral-600 dark:text-neutral-300'>Loading...</p>
      ) : (
        <div className='grid gap-4 md:grid-cols-2'>
          <Card>
            <CardHeader>
              <h2 className='font-medium'>Average ethics score</h2>
            </CardHeader>
            <CardContent>
              <p className='text-3xl font-semibold'>{avg}</p>
              <p className='text-sm text-neutral-600 dark:text-neutral-300'>
                Across all your recorded decisions
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <h2 className='font-medium'>Recent decisions</h2>
            </CardHeader>
            <CardContent>
              <ul className='space-y-2'>
                {items.map((d) => (
                  <li key={d.id} className='text-sm flex items-center justify-between'>
                    <span>{d.decision_id}</span>
                    <span className='font-medium'>{d.score}/10</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className='md:col-span-2'>
            <CardHeader>
              <h2 className='font-medium'>Performance chart</h2>
            </CardHeader>
            <CardContent>
              <div className='h-32 flex items-end gap-2'>
                {chartBars.map((b) => (
                  <div
                    key={b.i}
                    className='flex-1 bg-green-600'
                    style={{ height: `${(b.score / 10) * 100}%` }}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
