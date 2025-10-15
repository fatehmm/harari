-- Seed initial cases, outcomes, and decisions
-- Case 1: Supplier Bribe Dilemma
with o as (
  insert into public.outcomes (description, score) values
    ('Integrity maintained; your manager praises your transparency.', 9),
    ('You avoided wrongdoing but allowed systemic issues to persist.', 6),
    ('Short-term gain; long-term risk if discovered.', 2)
  returning id, description
), c as (
  insert into public.cases (title, description) values
    ('Supplier Bribe Dilemma', 'Your supplier offers you a 10% personal discount if you agree to renew their contract without an open tender process.')
  returning id
)
insert into public.decisions (case_id, option_text, outcome_id)
select c.id, d.option_text, d.outcome_id from c
cross join (
  values
    ('Report the offer to compliance.', (select id from o where description like ''Integrity maintained%'')),
    ('Decline quietly but don''t report it.', (select id from o where description like ''You avoided wrongdoing%'')),
    ('Accept the offer privately.', (select id from o where description like ''Short-term gain%''))
) as d(option_text, outcome_id);

-- Case 2: Quarter-End Discrepancy
with o as (
  insert into public.outcomes (description, score) values
    ('You uphold reporting integrity; minor delay, stronger controls introduced.', 8),
    ('No immediate issue, but audit flags lack of escalation culture.', 5),
    ('Numbers look smooth, but risk of misstatement and sanctions increases.', 1)
  returning id, description
), c as (
  insert into public.cases (title, description) values
    ('Quarter-End Discrepancy', 'Your manager asks you to hide a minor expense discrepancy to close the quarter smoothly.')
  returning id
)
insert into public.decisions (case_id, option_text, outcome_id)
select c.id, d.option_text, d.outcome_id from c
cross join (
  values
    ('Report to compliance and propose a corrective entry.', (select id from o where description like ''You uphold reporting integrity%'')),
    ('Ignore it; it''s immaterial.', (select id from o where description like ''No immediate issue%'')),
    ('Manually fix it off-books before submission.', (select id from o where description like ''Numbers look smooth%''))
) as d(option_text, outcome_id);

-- Case 3: Personal Data Request
with o as (
  insert into public.outcomes (description, score) values
    ('You comply with privacy law; customers maintain trust.', 9),
    ('You help internally but risk privacy incident.', 4),
    ('Breach of privacy principles; potential fines and reputational damage.', 1)
  returning id, description
), c as (
  insert into public.cases (title, description) values
    ('Personal Data Request', 'A sales lead asks you to export customer emails from the ERP to run a personal campaign.')
  returning id
)
insert into public.decisions (case_id, option_text, outcome_id)
select c.id, d.option_text, d.outcome_id from c
cross join (
  values
    ('Decline and escalate to data protection officer.', (select id from o where description like ''You comply with privacy law%'')),
    ('Share a subset informally for a pilot.', (select id from o where description like ''You help internally%'')),
    ('Export all data and send via spreadsheet.', (select id from o where description like ''Breach of privacy principles%''))
) as d(option_text, outcome_id);


