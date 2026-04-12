import { NextResponse } from 'next/server';
import { recurringTaskService } from '@/services/recurringTaskService';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { accountId: string; userId: string };
    await recurringTaskService.generateToday(body.accountId, body.userId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error) }, { status: 500 });
  }
}
