import { supabase } from '@/lib/supabase';
import { DailyStats, Task } from '@/types/db';
import { isoDate } from '@/utils/date';

function weightedContribution(task: Task) {
  if (!task.is_scored) return 0;
  if (task.completion_result === 'success') return task.weight;
  if (task.completion_result === 'partial') return task.weight * 0.5;
  return 0;
}

export const streakService = {
  computeDailyStats(tasks: Task[], accountId: string, userId: string): DailyStats {
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.completion_result !== 'pending').length;
    const totalWeight = tasks.reduce((sum, task) => sum + task.weight, 0);
    const doneWeight = tasks.reduce(
      (sum, task) => sum + (task.completion_result === 'success' ? task.weight : task.completion_result === 'partial' ? task.weight * 0.5 : 0),
      0
    );

    const scoredTasks = tasks.filter((t) => t.is_scored);
    const scoredWeight = scoredTasks.reduce((sum, task) => sum + task.weight, 0);
    const doneScoredWeight = scoredTasks.reduce((sum, task) => sum + weightedContribution(task), 0);

    const completionPercent = scoredWeight === 0 ? 0 : Math.round((doneScoredWeight / scoredWeight) * 100);
    const earnedPoints = scoredTasks.reduce((sum, task) => sum + (task.earned_points ?? 0), 0);
    const possiblePoints = scoredTasks.reduce((sum, task) => sum + task.weight * 10, 0);

    let result: DailyStats['result'] = 'fail';
    if (completionPercent >= 90 && scoredTasks.length >= 5 && scoredWeight >= 8) {
      result = 'success';
    } else if (completionPercent >= 75) {
      result = 'freeze';
    }

    return {
      account_id: accountId,
      user_id: userId,
      date: isoDate(),
      total_tasks: totalTasks,
      done_tasks: doneTasks,
      total_weight: totalWeight,
      done_weight: doneWeight,
      scored_weight: scoredWeight,
      done_scored_weight: doneScoredWeight,
      completion_percent: completionPercent,
      earned_points: earnedPoints,
      possible_points: possiblePoints,
      result
    };
  },

  async persistDailyStats(stats: DailyStats) {
    const { error } = await supabase.from('daily_stats').upsert(stats, { onConflict: 'account_id,date' });
    if (error) throw error;
  },

  async refreshUserStreak(userId: string, result: DailyStats['result']) {
    const { data: current, error: readError } = await supabase
      .from('user_stats')
      .select('current_streak,best_streak,days_active')
      .eq('user_id', userId)
      .maybeSingle();

    if (readError) throw readError;

    const state = current ?? { current_streak: 0, best_streak: 0, days_active: 0 };
    let currentStreak = state.current_streak;
    const daysActive = state.days_active + 1;

    if (result === 'success') currentStreak += 1;
    if (result === 'fail') currentStreak = 0;

    const bestStreak = Math.max(state.best_streak, currentStreak);

    const { error } = await supabase
      .from('user_stats')
      .upsert(
        { user_id: userId, current_streak: currentStreak, best_streak: bestStreak, days_active: daysActive },
        { onConflict: 'user_id' }
      );

    if (error) throw error;
  }
};
