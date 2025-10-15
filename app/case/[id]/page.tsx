'use client';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getCaseWithDecisions, getOutcomeById, recordUserDecision } from '@/lib/queries';
import { supabase } from '@/lib/supabase-client';
import type { Case, Decision, Outcome } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const caseId = Number(params.id);

  const [caseItem, setCaseItem] = useState<Case | null>(null);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [chosen, setChosen] = useState<Decision | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        window.location.href = '/auth';
      }
    });
    getCaseWithDecisions(caseId)
      .then(({ caseItem, decisions }) => {
        setCaseItem(caseItem);
        setDecisions(decisions);
      })
      .finally(() => setLoading(false));
  }, [caseId]);

  const scorePercent = useMemo(() => (outcome ? (outcome.score / 10) * 100 : 0), [outcome]);

  async function onChoose(decision: Decision) {
    setChosen(decision);
    const o = await getOutcomeById(decision.outcome_id);
    setOutcome(o);
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (userId) {
      await recordUserDecision({
        userId,
        caseId: decision.case_id,
        decisionId: decision.id,
        outcomeId: o.id,
        score: o.score,
      });
    }
  }

  return (
    <div className='px-4 py-10'>
      <Header />
      {loading ? (
        <p className='text-sm text-neutral-600 dark:text-neutral-300 mt-6'>Loading...</p>
      ) : caseItem ? (
        <div className='max-w-3xl mt-6'>
          <h1 className='text-2xl font-semibold'>{caseItem.title}</h1>
          <p className='mt-3 text-neutral-700 dark:text-neutral-300'>{caseItem.description}</p>

          <div className='mt-6 grid gap-3'>
            {decisions.map((d) => (
              <Button key={d.id} variant='outline' onClick={() => onChoose(d)} disabled={!!chosen}>
                {d.option_text}
              </Button>
            ))}
          </div>

          {outcome && (
            <Card className='mt-8'>
              <CardContent>
                <p className='text-sm text-neutral-700 dark:text-neutral-200'>
                  {outcome.description}
                </p>
                <div className='mt-4'>
                  <div className='flex items-center justify-between mb-2'>
                    <span className='text-sm font-medium'>Score</span>
                    <span className='text-sm'>{outcome.score}/10</span>
                  </div>
                  <Progress value={scorePercent} />
                </div>
                <div className='mt-6 flex gap-3'>
                  <Button variant='outline' onClick={() => router.push('/cases')}>
                    Back to cases
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <p className='text-sm mt-6'>Not found.</p>
      )}
    </div>
  );
}
