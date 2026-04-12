'use client';

import { Task } from '@/types/db';
import { useI18n } from '@/contexts/I18nContext';

interface TaskItemProps {
  task: Task;
  onComplete: (task: Task) => Promise<void>;
  onFail: (task: Task) => Promise<void>;
}

export function TaskItem({ task, onComplete, onFail }: TaskItemProps) {
  const { t } = useI18n();

  const resultLabel =
    task.completion_result === 'success'
      ? t('success')
      : task.completion_result === 'partial'
        ? t('partial')
        : task.completion_result === 'fail'
          ? t('failed')
          : t('pending');

  return (
    <div className="card" style={{ opacity: task.is_modified ? 0.8 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <h3 style={{ fontSize: 16 }}>{task.title}</h3>
        <span className={`badge ${task.completion_result}`}>{resultLabel}</span>
      </div>
      <p className="muted" style={{ marginTop: 6 }}>
        {task.task_type === 'timed' ? `${task.start_time ?? '--'} - ${task.end_time ?? '--'}` : t('anytimeLabel')} · {t('weight')} {task.weight}
      </p>
      {task.is_modified ? (
        <p className="muted" style={{ marginTop: 4 }}>
          {t('modifiedUnrankedHint')}
        </p>
      ) : null}
      <div className="grid grid-2" style={{ marginTop: 10 }}>
        <button className="primary" onClick={() => void onComplete(task)} disabled={task.completion_result !== 'pending'}>
          {t('complete')}
        </button>
        <button className="secondary" onClick={() => void onFail(task)} disabled={task.completion_result !== 'pending'}>
          {t('fail')}
        </button>
      </div>
    </div>
  );
}
