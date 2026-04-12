'use client';

import { FormEvent, useState } from 'react';
import { useI18n } from '@/contexts/I18nContext';

interface RecurringTaskFormProps {
  onSubmit: (payload: { title: string; weight: number; weekdays: number[] }) => Promise<void>;
}

const dayIndexes = [1, 2, 3, 4, 5, 6, 0];

export function RecurringTaskForm({ onSubmit }: RecurringTaskFormProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [weight, setWeight] = useState(1);
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);

  const dayLabel = (day: number) => {
    if (day === 1) return t('monday');
    if (day === 2) return t('tuesday');
    if (day === 3) return t('wednesday');
    if (day === 4) return t('thursday');
    if (day === 5) return t('friday');
    if (day === 6) return t('saturday');
    return t('sunday');
  };

  const toggleDay = (day: number) => {
    setWeekdays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || weekdays.length === 0) return;
    await onSubmit({ title, weight, weekdays });
    setTitle('');
  };

  return (
    <form className="card grid" onSubmit={submit}>
      <h3>{t('recurringTasks')}</h3>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('taskTitle')} />
      <input type="number" value={weight} min={1} max={10} onChange={(e) => setWeight(Math.max(1, Number(e.target.value)))} />
      <p className="muted">{t('weekdays')}</p>
      <div className="grid grid-2">
        {dayIndexes.map((day) => (
          <button
            key={day}
            type="button"
            className={weekdays.includes(day) ? 'primary' : 'secondary'}
            onClick={() => toggleDay(day)}
          >
            {dayLabel(day)}
          </button>
        ))}
      </div>
      <button className="primary" type="submit">
        {t('save')}
      </button>
    </form>
  );
}
