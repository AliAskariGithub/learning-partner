import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { connectionModels } from '@/db/schema';
import { getSession } from '@/lib/auth/session';
import { z } from 'zod';

const markSchema = z.object({
  modelId: z.string().min(1),
  connectionId: z.string().uuid().optional(),
  detail: z.string().max(300).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = markSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const conditions = [
    eq(connectionModels.userId, session.user.id),
    eq(connectionModels.modelId, parsed.data.modelId),
  ];
  if (parsed.data.connectionId) {
    conditions.push(eq(connectionModels.connectionId, parsed.data.connectionId));
  }

  await db
    .update(connectionModels)
    .set({
      verification: 'not_available',
      verificationDetail:
        parsed.data.detail || 'Not available on this key (reported during generation).',
      lastVerifiedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(and(...conditions));

  return NextResponse.json({ success: true });
}
