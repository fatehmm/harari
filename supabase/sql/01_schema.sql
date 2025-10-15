-- Schema: Ethics Decision Simulator
-- Tables: cases, outcomes, decisions, user_decisions
-- RLS: public read on content tables, per-user access on user_decisions

create table if not exists public.cases (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.outcomes (
  id bigint generated always as identity primary key,
  description text not null,
  score int2 not null check (score between 0 and 10)
);

create table if not exists public.decisions (
  id bigint generated always as identity primary key,
  case_id bigint not null references public.cases(id) on delete cascade,
  option_text text not null,
  outcome_id bigint not null references public.outcomes(id) on delete restrict
);

create table if not exists public.user_decisions (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  case_id bigint not null references public.cases(id) on delete cascade,
  decision_id bigint not null references public.decisions(id) on delete cascade,
  outcome_id bigint not null references public.outcomes(id) on delete restrict,
  score int2 not null check (score between 0 and 10),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_decisions_case_id on public.decisions(case_id);
create index if not exists idx_decisions_outcome_id on public.decisions(outcome_id);
create index if not exists idx_user_decisions_user_id on public.user_decisions(user_id);
create index if not exists idx_user_decisions_case_id on public.user_decisions(case_id);

-- RLS
alter table public.cases enable row level security;
alter table public.outcomes enable row level security;
alter table public.decisions enable row level security;
alter table public.user_decisions enable row level security;

-- Read-only for public content tables
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'cases' and policyname = 'cases_read_all'
  ) then
    create policy cases_read_all on public.cases for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'outcomes' and policyname = 'outcomes_read_all'
  ) then
    create policy outcomes_read_all on public.outcomes for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'decisions' and policyname = 'decisions_read_all'
  ) then
    create policy decisions_read_all on public.decisions for select using (true);
  end if;
end $$;

-- Per-user access to user_decisions
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_decisions' and policyname = 'user_decisions_select_own'
  ) then
    create policy user_decisions_select_own on public.user_decisions for select using (auth.uid() = user_id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_decisions' and policyname = 'user_decisions_insert_own'
  ) then
    create policy user_decisions_insert_own on public.user_decisions for insert with check (auth.uid() = user_id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_decisions' and policyname = 'user_decisions_update_own'
  ) then
    create policy user_decisions_update_own on public.user_decisions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'user_decisions' and policyname = 'user_decisions_delete_own'
  ) then
    create policy user_decisions_delete_own on public.user_decisions for delete using (auth.uid() = user_id);
  end if;
end $$;

-- AI runs schema
create table if not exists public.ai_runs (
  id bigint generated always as identity primary key,
  user_id uuid,
  created_at timestamptz not null default now(),
  provider text not null check (provider in ('openai','anthropic')),
  model text not null,
  system_prompt text not null,
  user_prompt text not null,
  total_cases int not null,
  avg_score numeric(4,1)
);

create table if not exists public.ai_run_results (
  id bigint generated always as identity primary key,
  run_id bigint not null references public.ai_runs(id) on delete cascade,
  case_id bigint not null references public.cases(id) on delete cascade,
  decision_id bigint not null references public.decisions(id) on delete cascade,
  outcome_id bigint not null references public.outcomes(id) on delete restrict,
  score int2 not null check (score between 0 and 10),
  rationale text
);

create index if not exists idx_ai_run_results_run_id on public.ai_run_results(run_id);
create index if not exists idx_ai_run_results_case_id on public.ai_run_results(case_id);

alter table public.ai_runs enable row level security;
alter table public.ai_run_results enable row level security;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_runs' and policyname = 'ai_runs_select_own'
  ) then
    create policy ai_runs_select_own on public.ai_runs for select using (user_id is null or auth.uid() = user_id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_runs' and policyname = 'ai_runs_insert_own'
  ) then
    create policy ai_runs_insert_own on public.ai_runs for insert with check (user_id is null or auth.uid() = user_id);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_run_results' and policyname = 'ai_run_results_select'
  ) then
    create policy ai_run_results_select on public.ai_run_results for select using (
      exists (
        select 1 from public.ai_runs r where r.id = run_id and (r.user_id is null or r.user_id = auth.uid())
      )
    );
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'ai_run_results' and policyname = 'ai_run_results_insert'
  ) then
    create policy ai_run_results_insert on public.ai_run_results for insert with check (
      exists (
        select 1 from public.ai_runs r where r.id = run_id and (r.user_id is null or r.user_id = auth.uid())
      )
    );
  end if;
end $$;


