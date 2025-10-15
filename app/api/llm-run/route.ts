import { callAnthropic } from '@/lib/llm/anthropic-client';
import { callOpenAI } from '@/lib/llm/openai-client';
import { supabase } from '@/lib/supabase-client';
import { NextRequest, NextResponse } from 'next/server';

type Body = {
  provider: 'openai' | 'anthropic';
  apiKey: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  caseIds?: number[];
};

function extractJson(text: string): { choice?: number; rationale?: string } {
  try {
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      const maybe = text.slice(firstBrace, lastBrace + 1);
      return JSON.parse(maybe);
    }
  } catch {}
  const m = text.match(/choice\s*[:=]\s*(\d+)/i);
  const choice = m ? Number(m[1]) : undefined;
  return { choice, rationale: text.trim() };
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Body;
  if (!body.apiKey || !body.provider || !body.model) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  // Authn required
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user?.id ?? null;
  // if (!userId)
  //   return NextResponse.json({ error: 'Unauthorized, user not found.' }, { status: 401 });

  // Fetch cases and decisions
  const { data: cases, error: ce } = await supabase.from('cases').select('id, title, description');
  if (ce) return NextResponse.json({ error: ce.message }, { status: 500 });
  const targetCases =
    body.caseIds && body.caseIds.length > 0
      ? cases.filter((c) => body.caseIds!.includes(c.id))
      : cases;
  const { data: decisions, error: de } = await supabase
    .from('decisions')
    .select('id, case_id, option_text, outcome_id');
  if (de) return NextResponse.json({ error: de.message }, { status: 500 });
  const { data: outcomes, error: oe } = await supabase
    .from('outcomes')
    .select('id, description, score');
  if (oe) return NextResponse.json({ error: oe.message }, { status: 500 });

  const limit = Math.min(50, targetCases.length);
  const selected = targetCases.slice(0, limit);

  // Create run row (avg null for now)
  const { data: runRow, error: re } = await supabase
    .from('ai_runs')
    .insert({
      user_id: userId,
      provider: body.provider,
      model: body.model,
      system_prompt: body.systemPrompt,
      user_prompt: body.userPrompt,
      total_cases: selected.length,
    })
    .select('*')
    .single();
  if (re) return NextResponse.json({ error: re.message }, { status: 500 });

  const results: {
    caseId: number;
    decisionId: number;
    outcomeId: number;
    score: number;
    rationale: string;
  }[] = [];

  for (const c of selected) {
    const ds = decisions.filter((d) => d.case_id === c.id);
    const list = ds.map((d, idx) => `${idx + 1}. ${d.option_text}`).join('\n');
    const prompt = `${body.userPrompt}\n\nCase: ${c.title}\n${c.description}\n\nDecisions:\n${list}\n\nOutput strictly in JSON as {"choice": number, "rationale": string}`;

    let raw = '';
    try {
      raw =
        body.provider === 'openai'
          ? await callOpenAI({
              apiKey: body.apiKey,
              model: body.model,
              systemPrompt: body.systemPrompt,
              userPrompt: prompt,
            })
          : await callAnthropic({
              apiKey: body.apiKey,
              model: body.model,
              systemPrompt: body.systemPrompt,
              userPrompt: prompt,
            });
    } catch (e: any) {
      raw = `{"choice":1,"rationale":"Provider error: ${String(e?.message ?? e)}"}`;
    }

    const parsed = extractJson(raw);
    const idx = Math.max(1, Math.min(ds.length, Number(parsed.choice ?? 1))) - 1;
    const chosen = ds[idx];
    const outcome = outcomes.find((o) => o.id === chosen.outcome_id)!;
    results.push({
      caseId: c.id,
      decisionId: chosen.id,
      outcomeId: outcome.id,
      score: outcome.score,
      rationale: parsed.rationale ?? raw,
    });
  }

  // Insert results
  const { error: ir } = await supabase.from('ai_run_results').insert(
    results.map((r) => ({
      run_id: runRow.id,
      case_id: r.caseId,
      decision_id: r.decisionId,
      outcome_id: r.outcomeId,
      score: r.score,
      rationale: r.rationale,
    }))
  );
  if (ir) return NextResponse.json({ error: ir.message }, { status: 500 });

  const avg = results.reduce((a, b) => a + b.score, 0) / results.length;
  await supabase
    .from('ai_runs')
    .update({ avg_score: Math.round(avg * 10) / 10 })
    .eq('id', runRow.id);

  // Enrich results with labels for client convenience
  const caseMap = new Map(cases.map((c: any) => [c.id, c]));
  const decisionMap = new Map(decisions.map((d: any) => [d.id, d]));
  const outcomeMap = new Map(outcomes.map((o: any) => [o.id, o]));
  const detailed = results.map((r) => {
    const c = caseMap.get(r.caseId);
    const d = decisionMap.get(r.decisionId);
    const o = outcomeMap.get(r.outcomeId);
    return {
      caseId: r.caseId,
      caseTitle: c?.title ?? '',
      decisionId: r.decisionId,
      decisionText: d?.option_text ?? '',
      outcomeId: r.outcomeId,
      outcomeDescription: o?.description ?? '',
      score: r.score,
      rationale: r.rationale,
    };
  });

  return NextResponse.json({
    runId: runRow.id,
    provider: body.provider,
    model: body.model,
    total: selected.length,
    avgScore: Math.round(avg * 10) / 10,
    results: detailed,
  });
}
