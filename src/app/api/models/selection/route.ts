import { NextRequest, NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { connectionModels, connections } from '@/db/schema';
import { getSession } from '@/lib/auth/session';
import { updateConnectionModelSelections } from '@/lib/models/service';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const selectionSchema = z.object({
  connectionId: z.string().uuid(),
  selectedModelIds: z.array(z.string()).optional(),
  pinnedModelIds: z.array(z.string()).optional(),
  removeModelIds: z.array(z.string()).optional(),
  togglePinModelId: z.string().optional(),
  groqKeyTier: z.enum(['free', 'paid', 'unknown']).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = selectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid selection payload.' }, { status: 400 });
  }

  const { connectionId, selectedModelIds, pinnedModelIds, removeModelIds, togglePinModelId, groqKeyTier } =
    parsed.data;

  try {
    if (groqKeyTier) {
      const reason =
        groqKeyTier === 'free'
          ? 'Marked as Groq Free Plan by user.'
          : groqKeyTier === 'paid'
          ? 'Marked as Groq Paid Plan by user.'
          : 'Groq plan tier not specified.';

      await db
        .update(connections)
        .set({
          keyTier: groqKeyTier,
          keyTierReason: reason,
          updatedAt: new Date(),
        })
        .where(and(eq(connections.id, connectionId), eq(connections.userId, session.user.id)));

      await db
        .update(connectionModels)
        .set({ tier: groqKeyTier, updatedAt: new Date() })
        .where(and(eq(connectionModels.connectionId, connectionId), eq(connectionModels.userId, session.user.id)));
    }

    if (togglePinModelId) {
      const [existing] = await db
        .select()
        .from(connectionModels)
        .where(
          and(
            eq(connectionModels.connectionId, connectionId),
            eq(connectionModels.userId, session.user.id),
            eq(connectionModels.modelId, togglePinModelId)
          )
        )
        .limit(1);

      if (existing) {
        await db
          .update(connectionModels)
          .set({ pinned: !existing.pinned, updatedAt: new Date() })
          .where(eq(connectionModels.id, existing.id));
      }
    }

    const result = await updateConnectionModelSelections(session.user.id, connectionId, {
      selectedModelIds,
      pinnedModelIds,
      removeModelIds,
    });

    revalidatePath('/app');
    revalidatePath('/settings');

    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save selection.' },
      { status: 400 }
    );
  }
}
