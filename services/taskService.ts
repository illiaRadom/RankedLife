import { supabase } from '@/lib/supabase';
import { CompletionResult, Task, TaskType } from '@/types/db';
import { isoDate, isNowWithinRange } from '@/utils/date';

interface CreateTaskInput {
  accountId: string;
  userId: string;
  title: string;
  weight: number;
  taskType: TaskType;
  startTime?: string;
  endTime?: string;
  isModified?: boolean;
  isRecurring?: boolean;
}

function computePossiblePoints(weight: number) {
  return weight * 10;
}

export const taskService = {
  async listToday(accountId: string) {
    const today = isoDate();
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('account_id', accountId)
      .eq('date', today)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as Task[];
  },

  async createTask(input: CreateTaskInput) {
    const row = {
      account_id: input.accountId,
      user_id: input.userId,
      title: input.title,
      difficulty: 1,
      weight: input.weight,
      status: 'pending',
      date: isoDate(),
      note: null,
      estimated_minutes: null,
      source_type: input.isRecurring ? 'recurring' : 'manual',
      is_recurring: input.isRecurring ?? false,
      is_modified: input.isModified ?? false,
      is_scored: !(input.isModified ?? false),
      task_type: input.taskType,
      start_time: input.taskType === 'timed' ? input.startTime ?? null : null,
      end_time: input.taskType === 'timed' ? input.endTime ?? null : null,
      completion_result: 'pending',
      earned_points: 0
    };

    const { data, error } = await supabase.from('tasks').insert(row).select('*').single();
    if (error) throw error;
    return data as Task;
  },

  async completeTask(task: Task) {
    let result: CompletionResult = 'success';
    let scoredFactor = 1;

    if (task.task_type === 'timed') {
      const inRange = isNowWithinRange(task.start_time, task.end_time);
      result = inRange ? 'success' : 'partial';
      scoredFactor = inRange ? 1 : 0.5;
    }

    const earned = task.is_scored ? computePossiblePoints(task.weight) * scoredFactor : 0;

    const { error } = await supabase
      .from('tasks')
      .update({
        status: 'done',
        completion_result: result,
        earned_points: earned,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', task.id)
      .eq('account_id', task.account_id);

    if (error) throw error;
  },

  async failTask(task: Task) {
    const { error } = await supabase
      .from('tasks')
      .update({
        status: 'done',
        completion_result: 'fail',
        earned_points: 0,
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', task.id)
      .eq('account_id', task.account_id);
    if (error) throw error;
  }
};
