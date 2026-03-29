export interface BoulderState {
  active_plan: string;
  started_at: string;
  session_ids: string[];
  plan_name: string;
  worktree_path?: string;
}

export interface PlanProgress {
  total: number;
  completed: number;
  isComplete: boolean;
}

export interface SessionState {
  failure_count?: number;
  last_failure_at?: number;
  cooldown_until?: number;
  agent_type?: string;
  agent_id?: string;
  [key: string]: unknown;
}
