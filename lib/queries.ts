import { supabase } from "./supabase-client";
import type { Case, Decision, Outcome, UserDecision } from "./types";

export async function getCases(): Promise<Case[]> {
  const { data, error } = await supabase
    .from("cases")
    .select("id, title, description, created_at")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data as Case[];
}

export async function getCaseWithDecisions(caseId: number): Promise<{ caseItem: Case; decisions: Decision[]; }> {
  const [{ data: c, error: ce }, { data: d, error: de }] = await Promise.all([
    supabase.from("cases").select("id, title, description, created_at").eq("id", caseId).single(),
    supabase.from("decisions").select("id, case_id, option_text, outcome_id").eq("case_id", caseId).order("id"),
  ]);
  if (ce) throw ce;
  if (de) throw de;
  return { caseItem: c as Case, decisions: (d ?? []) as Decision[] };
}

export async function getOutcomeById(outcomeId: number): Promise<Outcome> {
  const { data, error } = await supabase
    .from("outcomes")
    .select("id, description, score")
    .eq("id", outcomeId)
    .single();
  if (error) throw error;
  return data as Outcome;
}

export async function recordUserDecision(params: {
  userId: string;
  caseId: number;
  decisionId: number;
  outcomeId: number;
  score: number;
}): Promise<UserDecision> {
  const { data, error } = await supabase
    .from("user_decisions")
    .insert({
      user_id: params.userId,
      case_id: params.caseId,
      decision_id: params.decisionId,
      outcome_id: params.outcomeId,
      score: params.score,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as UserDecision;
}

export async function getUserDecisions(userId: string, limit = 5): Promise<(UserDecision & { case_title?: string; decision_text?: string; })[]> {
  // Fetch last decisions and join minimal metadata client-side
  const { data, error } = await supabase
    .from("user_decisions")
    .select("id, user_id, case_id, decision_id, outcome_id, score, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  const decisions = (data ?? []) as UserDecision[];
  if (decisions.length === 0) return [];

  const caseIds = Array.from(new Set(decisions.map(d => d.case_id)));
  const decisionIds = Array.from(new Set(decisions.map(d => d.decision_id)));

  const [{ data: casesData }, { data: decsData }] = await Promise.all([
    supabase.from("cases").select("id, title").in("id", caseIds),
    supabase.from("decisions").select("id, option_text").in("id", decisionIds),
  ]);

  const caseMap = new Map((casesData ?? []).map(c => [c.id as number, c.title as string]));
  const decMap = new Map((decsData ?? []).map(d => [d.id as number, d.option_text as string]));

  return decisions.map(d => ({
    ...d,
    case_title: caseMap.get(d.case_id),
    decision_text: decMap.get(d.decision_id),
  }));
}

export async function getUserAverageScore(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from("user_decisions")
    .select("score");
  if (error) throw error;
  const scores = (data as { score: number }[]).filter(Boolean).map(s => s.score);
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 10) / 10;
}


