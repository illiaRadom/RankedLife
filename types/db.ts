export type CompletionResult = 'pending' | 'success' | 'partial' | 'fail';
export type TaskType = 'anytime' | 'timed';

export interface Profile {
  id: string;
  nickname: string | null;
  goal: string | null;
  language: string | null;
  created_at?: string;
}

export interface Task {
  id: string;
  account_id: string;
  user_id: string;
  title: string;
  difficulty: number;
  weight: number;
  status: string;
  date: string;
  note: string | null;
  estimated_minutes: number | null;
  source_type: string | null;
  is_recurring: boolean;
  is_modified: boolean;
  is_scored: boolean;
  task_type: TaskType;
  start_time: string | null;
  end_time: string | null;
  completion_result: CompletionResult;
  earned_points: number;
  created_at: string;
  completed_at: string | null;
  updated_at: string;
}

export interface DailyStats {
  id?: string;
  account_id: string;
  user_id: string;
  date: string;
  total_tasks: number;
  done_tasks: number;
  total_weight: number;
  done_weight: number;
  scored_weight: number;
  done_scored_weight: number;
  completion_percent: number;
  earned_points: number;
  possible_points: number;
  result: 'success' | 'freeze' | 'fail';
}

export interface WeeklyPlan {
  id?: string;
  account_id: string;
  user_id: string;
  week_start: string;
  main_goal: string | null;
  notes: string | null;
  monday_note: string | null;
  tuesday_note: string | null;
  wednesday_note: string | null;
  thursday_note: string | null;
  friday_note: string | null;
  saturday_note: string | null;
  sunday_note: string | null;
}

export interface UserStats {
  current_streak: number;
  best_streak: number;
  days_active: number;
}
