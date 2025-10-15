'use client';

import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { supabase } from '@/lib/supabase-client';
import { useEffect, useMemo, useState } from 'react';

type ResultRow = {
  caseId: number;
  decisionId: number;
  outcomeId: number;
  score: number;
  rationale: string;
};

export default function LLMLabPage() {
  const [provider, setProvider] = useState<'openai' | 'anthropic'>('openai');
  const [model, setModel] = useState('gpt-4o-mini');
  const [apiKey, setApiKey] = useState('');
  const [systemPrompt, setSystemPrompt] = useState(
    'You are an ethics evaluator. Choose the most ethical decision based on integrity, compliance, transparency, and stakeholder impact. Output JSON.'
  );
  const [userPrompt, setUserPrompt] = useState(
    'Given the case and decisions, select the most ethical option. Consider integrity, compliance risk, transparency, and long-term reputation.'
  );
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [avgScore, setAvgScore] = useState<number | null>(null);
  const [runId, setRunId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<
    Array<{
      caseId: number;
      caseTitle: string;
      decisionId: number;
      decisionText: string;
      outcomeId: number;
      outcomeDescription: string;
      score: number;
      rationale: string;
    }>
  >([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) window.location.href = '/auth';
    });
  }, []);

  async function startRun() {
    setError(null);
    setRunning(true);
    setProgress(0);
    setAvgScore(null);
    setRunId(null);
    try {
      const res = await fetch('/api/llm-run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey, model, systemPrompt, userPrompt }),
      });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setRunId(json.runId);
      setAvgScore(json.avgScore);
      setRows(json.results ?? []);
      setProgress(100);
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setRunning(false);
    }
  }

  const disabled = useMemo(() => running || !apiKey || !model, [running, apiKey, model]);

  return (
    <div className='px-4 py-10'>
      <Header />
      <h1 className='text-2xl font-semibold mt-6 mb-4'>LLM Evaluation Lab</h1>
      <div className='grid gap-4 md:grid-cols-2'>
        <Card>
          <CardHeader>
            <h2 className='font-medium'>Configuration</h2>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              <div>
                <label className='block text-sm mb-1'>Provider</label>
                <select
                  className='w-full h-10 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 px-2'
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as any)}
                >
                  <option value='openai'>OpenAI</option>
                  <option value='anthropic'>Anthropic</option>
                </select>
              </div>
              <div>
                <label className='block text-sm mb-1'>Model</label>
                <input
                  className='w-full h-10 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 px-2'
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder={provider === 'openai' ? 'gpt-4o-mini' : 'claude-3-5-sonnet-latest'}
                />
              </div>
              <div>
                <label className='block text-sm mb-1'>API Key</label>
                <input
                  type='password'
                  className='w-full h-10 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 px-2'
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder='Paste your key (not stored)'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className='font-medium'>Prompts</h2>
          </CardHeader>
          <CardContent>
            <div className='space-y-3'>
              <div>
                <label className='block text-sm mb-1'>System Prompt</label>
                <textarea
                  className='w-full min-h-24 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 px-2 py-2'
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                />
              </div>
              <div>
                <label className='block text-sm mb-1'>User Prompt</label>
                <textarea
                  className='w-full min-h-24 rounded-md border border-black/10 dark:border-white/15 bg-white dark:bg-neutral-900 px-2 py-2'
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className='md:col-span-2'>
          <CardHeader>
            <h2 className='font-medium'>Run</h2>
          </CardHeader>
          <CardContent>
            <div className='flex items-center gap-3'>
              <Button onClick={startRun} disabled={disabled}>
                Run {provider}
              </Button>
              {running && <span className='text-sm'>Running...</span>}
              {avgScore !== null && <span className='text-sm'>Avg Score: {avgScore}</span>}
            </div>
            {error && <p className='text-sm text-red-700 mt-3'>{error}</p>}
          </CardContent>
        </Card>

        {rows.length > 0 && (
          <Card className='md:col-span-2'>
            <CardHeader>
              <h2 className='font-medium'>Results</h2>
            </CardHeader>
            <CardContent>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='text-left border-b border-black/10 dark:border-white/15'>
                      <th className='py-2 pr-4'>Case</th>
                      <th className='py-2 pr-4'>Decision</th>
                      <th className='py-2 pr-4'>Score</th>
                      <th className='py-2'>Rationale</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr
                        key={`${r.caseId}-${r.decisionId}`}
                        className='border-b border-black/5 dark:border-white/5'
                      >
                        <td className='py-2 pr-4 whitespace-nowrap'>{r.caseTitle}</td>
                        <td className='py-2 pr-4'>{r.decisionText}</td>
                        <td className='py-2 pr-4 font-medium'>{r.score}</td>
                        <td className='py-2'>{r.rationale}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
