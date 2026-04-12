export function isoDate(input = new Date()) {
  return input.toISOString().split('T')[0];
}

export function getWeekStart(input = new Date()) {
  const d = new Date(input);
  const day = d.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + diff);
  return isoDate(d);
}

export function isNowWithinRange(startTime: string | null, endTime: string | null) {
  if (!startTime || !endTime) return true;
  const now = new Date();
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const start = new Date(now);
  const end = new Date(now);
  start.setHours(sh, sm, 0, 0);
  end.setHours(eh, em, 0, 0);
  return now >= start && now <= end;
}
