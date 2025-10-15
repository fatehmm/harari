export type Case = {
  id: number;
  title: string;
  description: string;
  created_at: string;
};

export type Outcome = {
  id: number;
  description: string;
  score: number; // 0..10
};

export type Decision = {
  id: number;
  case_id: number;
  option_text: string;
  outcome_id: number;
};

export type UserDecision = {
  id: number;
  user_id: string;
  case_id: number;
  decision_id: number;
  outcome_id: number;
  score: number;
  created_at: string;
};


