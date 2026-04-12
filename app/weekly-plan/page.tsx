'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/contexts/I18nContext';
import { weeklyPlanService } from '@/services/weeklyPlanService';
import { getWeekStart } from '@/utils/date';

export default function WeeklyPlanPage() {
  const { t } = useI18n();
  const { session, accountId, loading } = useAuth();
  const router = useRouter();

  const [status, setStatus] = useState('');
  const [form, setForm] = useState({
    main_goal: '',
    notes: '',
    monday_note: '',
    tuesday_note: '',
    wednesday_note: '',
    thursday_note: '',
    friday_note: '',
    saturday_note: '',
    sunday_note: ''
  });

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/auth');
      return;
    }
    if (!accountId) return;

    void (async () => {
      const plan = await weeklyPlanService.getCurrent(accountId);
      if (plan) {
        setForm({
          main_goal: plan.main_goal ?? '',
          notes: plan.notes ?? '',
          monday_note: plan.monday_note ?? '',
          tuesday_note: plan.tuesday_note ?? '',
          wednesday_note: plan.wednesday_note ?? '',
          thursday_note: plan.thursday_note ?? '',
          friday_note: plan.friday_note ?? '',
          saturday_note: plan.saturday_note ?? '',
          sunday_note: plan.sunday_note ?? ''
        });
      }
    })();
  }, [loading, session, accountId, router]);

  const save = async () => {
    if (!session?.user || !accountId) return;
    await weeklyPlanService.save({
      account_id: accountId,
      user_id: session.user.id,
      week_start: getWeekStart(),
      ...form
    });
    setStatus(t('saved'));
  };

  const fields: Array<{ key: keyof typeof form; label: string }> = [
    { key: 'monday_note', label: t('monday') },
    { key: 'tuesday_note', label: t('tuesday') },
    { key: 'wednesday_note', label: t('wednesday') },
    { key: 'thursday_note', label: t('thursday') },
    { key: 'friday_note', label: t('friday') },
    { key: 'saturday_note', label: t('saturday') },
    { key: 'sunday_note', label: t('sunday') }
  ];

  return (
    <MobileShell>
      <div className="card grid">
        <h1>{t('weeklyPlan')}</h1>
        <input
          placeholder={t('mainGoal')}
          value={form.main_goal}
          onChange={(e) => setForm((prev) => ({ ...prev, main_goal: e.target.value }))}
        />
        <textarea
          placeholder={t('notes')}
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
        />
        {fields.map((field) => (
          <textarea
            key={field.key}
            placeholder={field.label}
            value={form[field.key]}
            onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
          />
        ))}
        <button className="primary" onClick={() => void save()}>
          {t('save')}
        </button>
        {status ? <p className="muted">{status}</p> : null}
      </div>
    </MobileShell>
  );
}
