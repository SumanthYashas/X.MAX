import { NextResponse } from 'next/server';
import { resetStore } from '@/src/lib/analytics-store';

export async function POST() {
  resetStore();
  return NextResponse.json({ ok: true });
}
