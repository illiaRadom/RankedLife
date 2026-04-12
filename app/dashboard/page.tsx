'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MobileShell } from '@/components/MobileShell';
import { StatCard } from '@/components/StatCard';
import { TaskForm } from '@/components/TaskForm';
import { TaskItem } from '@/components/TaskItem';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { RecurringTaskForm } from '@/components/RecurringTaskForm';
import { useAuth } from '@/hooks/useAuth';
import { useI18n } from '@/contexts/I18nContext';
import { taskService } from '@/services/taskService';
import { streakService } from '@/services/streakService';
import { recurringTaskService } from '@/services/recurringTaskService';
import { Task } from '@/types/db';

export default function DashboardPage() {
  const { t } = useI18n();
  const { loading, session, profile, accountId, userStats, refresh } = useAuth();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [completionPercent, setCompletionPercent] = useState(0);
  const [todayPoints, setTodayPoints] = useState({ earned: 0, possible: 0 });

  const loadTasks = async () => {
    if (!accountId || !session?.user) return;
    await recurringTaskService.generateToday(accountId, session.user.id);
    const todayTasks = await taskService.listToday(accountId);
    setTasks(todayTasks);

    const stats = streakService.computeDailyStats(todayTasks, accountId, session.user.id);
    setCompletionPercent(stats.completion_percent);
    setTodayPoints({ earned: stats.earned_points, possible: stats.possible_points });
    await streakService.persistDailyStats(stats);
    await streakService.refreshUserStreak(session.user.id, stats.result);
    await refresh();
  };

  useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/auth');
      return;
    }
    if (!profile?.goal) {
      router.replace('/onboarding');
      return;
    }
    void loadTasks();
  }, [loading, session, profile?.goal, accountId, router]);

  const onAddTask = async (payload: {
    title: string;
    weight: number;
    taskType: 'anytime' | 'timed';
    startTime?: string;
    endTime?: string;
    isModified?: boolean;
  }) => {
    if (!accountId || !session?.user) return;
    await taskService.createTask({
      accountId,
      userId: session.user.id,
      title: payload.title,
      weight: payload.weight,
      taskType: payload.taskType,
      startTime: payload.startTime,
      endTime: payload.endTime,
      isModified: payload.isModified
    });
    await loadTasks();
  };

  const onAddRecurring = async (payload: { title: string; weight: number; weekdays: number[] }) => {
    if (!accountId || !session?.user) return;
    await recurringTaskService.createRecurringTask({
      accountId,
      userId: session.user.id,
      title: payload.title,
      weight: payload.weight,
      weekdays: payload.weekdays
    });
    await recurringTaskService.generateToday(accountId, session.user.id);
    await loadTasks();
  };

  const onComplete = async (task: Task) => {
    await taskService.completeTask(task);
    await loadTasks();
  };

  const onFail = async (task: Task) => {
    await taskService.failTask(task);
    await loadTasks();
  };

  return (
    <MobileShell>
      <div className="card grid" style={{ gap: 10 }}>
        <h1>{t('appName')}</h1>
        <p className="muted">{new Date().toLocaleDateString()}</p>
        <LanguageSwitcher />
      </div>

      <div className="grid grid-2">
        <StatCard label={t('currentStreak')} value={userStats?.current_streak ?? 0} />
        <StatCard label={t('bestStreak')} value={userStats?.best_streak ?? 0} />
        <StatCard label={t('todayProgress')} value={`${todayPoints.earned}/${todayPoints.possible}`} />
        <StatCard label={t('completionPercent')} value={`${completionPercent}%`} />
      </div>

      <div className="card">
        <p className="muted">{t('selectedGoal')}</p>
        <h3 style={{ marginTop: 4 }}>{profile?.goal ?? '-'}</h3>
      </div>

      <TaskForm onSubmit={onAddTask} />
      <RecurringTaskForm onSubmit={onAddRecurring} />

      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onComplete={onComplete} onFail={onFail} />
      ))}

      <div className="card">
        <p className="muted">{t('recommendations')}</p>
        <p style={{ marginTop: 6 }}>{t('placeholderRecommendation')}</p>
      </div>
    </MobileShell>
  );
}
