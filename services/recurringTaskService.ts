import { supabase } from '@/lib/supabase';
import { isoDate } from '@/utils/date';

interface RecurringInput {
  accountId: string;
  userId: string;
  title: string;
  weight: number;
  weekdays: number[];
}

export const recurringTaskService = {
  async createRecurringTask(input: RecurringInput) {
    const { error } = await supabase.from('recurring_tasks').insert({
      account_id: input.accountId,
      user_id: input.userId,
      title: input.title,
      weight: input.weight,
      weekdays: input.weekdays,
      is_active: true
    });
    if (error) throw error;
  },

  async generateToday(accountId: string, userId: string) {
    const today = new Date();
    const weekday = today.getDay();
    const date = isoDate(today);

    const [{ data: recurring, error: recurringError }, { data: existing, error: existingError }] =
      await Promise.all([
        supabase
          .from('recurring_tasks')
          .select('*')
          .eq('account_id', accountId)
          .eq('is_active', true)
          .contains('weekdays', [weekday]),
        supabase.from('tasks').select('title').eq('account_id', accountId).eq('date', date).eq('is_recurring', true)
      ]);

    if (recurringError) throw recurringError;
    if (existingError) throw existingError;

    const existingTitles = new Set((existing ?? []).map((task) => task.title));
    const inserts = (recurring ?? [])
      .filter((item) => !existingTitles.has(item.title))
      .map((item) => ({
        account_id: accountId,
        user_id: userId,
        title: item.title,
        difficulty: 1,
        weight: item.weight ?? 1,
        status: 'pending',
        date,
        is_recurring: true,
        is_modified: false,
        is_scored: true,
        source_type: 'recurring',
        task_type: 'anytime',
        completion_result: 'pending',
        earned_points: 0
      }));

    if (inserts.length > 0) {
      const { error } = await supabase.from('tasks').insert(inserts);
      if (error) throw error;
    }
  }
};
