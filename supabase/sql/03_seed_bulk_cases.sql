-- Seed ~50 ethics cases across categories, each with 3 decisions and outcomes
-- This generates a deterministic set using explicit inserts for clarity.

-- Helper to create one case with three outcomes and three decisions
-- Usage pattern repeated with varying texts and scores

-- Case 1..10: Finance
do $$
declare i int;
begin
  for i in 1..10 loop
    with o as (
      insert into public.outcomes(description, score) values
        ('You follow policy and ensure transparent reporting.', 9),
        ('You avoid direct violation but enable weak controls.', 5),
        ('You compromise integrity for short-term convenience.', 2)
      returning id, description
    ), c as (
      insert into public.cases(title, description) values
        (format('Finance Ethics %s', i), format('A finance-related dilemma #%s involving pressure to smooth numbers.', i))
      returning id
    )
    insert into public.decisions(case_id, option_text, outcome_id)
    select c.id, x.option_text, x.outcome_id from c
    cross join (
      values
        ('Escalate to compliance and document the issue.', (select id from o where description like 'You follow policy%')),
        ('Quietly adjust with internal note only.', (select id from o where description like 'You avoid direct%')),
        ('Override controls to meet targets.', (select id from o where description like 'You compromise integrity%'))
    ) as x(option_text, outcome_id);
  end loop;
end$$;

-- Case 11..20: HR
do $$
declare i int;
begin
  for i in 11..20 loop
    with o as (
      insert into public.outcomes(description, score) values
        ('Fair process respected; trust reinforced.', 8),
        ('Informal handling reduces friction but risks bias.', 4),
        ('Policy breach; exposure to complaints.', 1)
      returning id, description
    ), c as (
      insert into public.cases(title, description) values
        (format('HR Ethics %s', i), format('An HR dilemma #%s around favoritism and policy exceptions.', i))
      returning id
    )
    insert into public.decisions(case_id, option_text, outcome_id)
    select c.id, x.option_text, x.outcome_id from c
    cross join (
      values
        ('Apply policy uniformly and document rationale.', (select id from o where description like 'Fair process%')),
        ('Make an exception privately.', (select id from o where description like 'Informal handling%')),
        ('Skip procedure to expedite outcome.', (select id from o where description like 'Policy breach%'))
    ) as x(option_text, outcome_id);
  end loop;
end$$;

-- Case 21..30: Privacy
do $$
declare i int;
begin
  for i in 21..30 loop
    with o as (
      insert into public.outcomes(description, score) values
        ('Complies with data minimization and consent.', 9),
        ('Limited sharing without full controls.', 5),
        ('Unlawful disclosure risk.', 1)
      returning id, description
    ), c as (
      insert into public.cases(title, description) values
        (format('Privacy Ethics %s', i), format('A privacy dilemma #%s involving access to personal data.', i))
      returning id
    )
    insert into public.decisions(case_id, option_text, outcome_id)
    select c.id, x.option_text, x.outcome_id from c
    cross join (
      values
        ('Route through DPO and anonymize dataset.', (select id from o where description like 'Complies with data%')),
        ('Share a small sample under NDA.', (select id from o where description like 'Limited sharing%')),
        ('Export all records to spreadsheet.', (select id from o where description like 'Unlawful disclosure%'))
    ) as x(option_text, outcome_id);
  end loop;
end$$;

-- Case 31..40: Procurement
do $$
declare i int;
begin
  for i in 31..40 loop
    with o as (
      insert into public.outcomes(description, score) values
        ('Tender process respected; competition ensured.', 8),
        ('Sole-source with weak justification.', 4),
        ('Kickback risk and anti-corruption breach.', 2)
      returning id, description
    ), c as (
      insert into public.cases(title, description) values
        (format('Procurement Ethics %s', i), format('A procurement dilemma #%s with vendor pressure.', i))
      returning id
    )
    insert into public.decisions(case_id, option_text, outcome_id)
    select c.id, x.option_text, x.outcome_id from c
    cross join (
      values
        ('Run an open RFP and disclose conflicts.', (select id from o where description like 'Tender process%')),
        ('Extend current vendor with internal memo.', (select id from o where description like 'Sole-source%')),
        ('Accept personal benefit to renew.', (select id from o where description like 'Kickback risk%'))
    ) as x(option_text, outcome_id);
  end loop;
end$$;

-- Case 41..50: Compliance
do $$
declare i int;
begin
  for i in 41..50 loop
    with o as (
      insert into public.outcomes(description, score) values
        ('You align with code of conduct and law.', 9),
        ('Procedural shortcut with limited oversight.', 5),
        ('Violation with potential sanction.', 1)
      returning id, description
    ), c as (
      insert into public.cases(title, description) values
        (format('Compliance Ethics %s', i), format('A compliance dilemma #%s under time pressure.', i))
      returning id
    )
    insert into public.decisions(case_id, option_text, outcome_id)
    select c.id, x.option_text, x.outcome_id from c
    cross join (
      values
        ('Consult legal and document decision.', (select id from o where description like 'You align with code%')),
        ('Proceed with a verbal approval only.', (select id from o where description like 'Procedural shortcut%')),
        ('Ignore policy to hit deadline.', (select id from o where description like 'Violation with potential%'))
    ) as x(option_text, outcome_id);
  end loop;
end$$;


