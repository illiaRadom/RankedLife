'use client';

import { FormEvent, useState } from 'react';
import { TaskType } from '@/types/db';
import { useI18n } from '@/contexts/I18nContext';

interface TaskFormProps {
  onSubmit: (payload: {
    title: string;
    weight: number;
    taskType: TaskType;
    startTime?: string;
    endTime?: string;
    isModified?: boolean;
  }) => Promise<void>;
}

export function TaskForm({ onSubmit }: TaskFormProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [weight, setWeight] = useState(1);
  const [taskType, setTaskType] = useState<TaskType>('anytime');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [isModified, setIsModified] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onSubmit({
      title,
      weight,
      taskType,
      startTime,
      endTime,
      isModified
    });
    setTitle('');
    setWeight(1);
    setTaskType('anytime');
    setIsModified(false);
  };

  return (
    <form className="card grid" onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('taskTitle')} />
      <div className="grid grid-2">
        <select value={taskType} onChange={(e) => setTaskType(e.target.value as TaskType)}>
          <option value="anytime">{t('anytimeTask')}</option>
          <option value="timed">{t('timedTask')}</option>
        </select>
        <input
          value={weight}
          type="number"
          min={1}
          max={10}
          onChange={(e) => setWeight(Math.max(1, Number(e.target.value)))}
          placeholder={t('weight')}
        />
      </div>
      {taskType === 'timed' ? (
        <div className="grid grid-2">
          <input aria-label={t('startTime')} title={t('startTime')} type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <input aria-label={t('endTime')} title={t('endTime')} type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
      ) : null}
      <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <input type="checkbox" checked={isModified} onChange={(e) => setIsModified(e.target.checked)} />
        <span className="muted">{t('modified')}</span>
      </label>
      <button className="primary" type="submit">
        {t('addTask')}
      </button>
    </form>
  );
}
