import { supabase } from '@/lib/supabase';
import { WeeklyPlan } from '@/types/db';
import { getWeekStart } from '@/utils/date';

export const weeklyPlanService = {
  async getCurrent(accountId: string) {
    const weekStart = getWeekStart();
    const { data, error } = await supabase
      .from('weekly_plans')
      .select('*')
      .eq('account_id', accountId)
      .eq('week_start', weekStart)
      .maybeSingle();
    if (error) throw error;
    return data as WeeklyPlan | null;
  },

  async save(plan: WeeklyPlan) {
    const { error } = await supabase.from('weekly_plans').upsert(plan, { onConflict: 'account_id,week_start' });
    if (error) throw error;
  }
};
