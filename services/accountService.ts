import { supabase } from '@/lib/supabase';

export const accountService = {
  async getPrimaryAccountId(userId: string) {
    const { data, error } = await supabase
      .from('account_members')
      .select('account_id, role, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data?.account_id ?? null;
  },

  async safeBootstrapFallback(userId: string) {
    const accountId = await this.getPrimaryAccountId(userId);
    if (!accountId) return null;

    await Promise.allSettled([
      supabase.from('user_stats').upsert({ user_id: userId }, { onConflict: 'user_id' }),
      supabase
        .from('account_stats')
        .upsert({ account_id: accountId, updated_at: new Date().toISOString() }, { onConflict: 'account_id' }),
      supabase.from('ui_preferences').upsert({ user_id: userId }, { onConflict: 'user_id' }),
      supabase.from('notification_settings').upsert({ user_id: userId }, { onConflict: 'user_id' })
    ]);

    return accountId;
  }
};
