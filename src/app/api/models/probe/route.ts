import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/ratelimit';
import { STORAGE_LIMITS } from '@/config/limits';
import { probeConnectionModels } from '@/lib/models/service';
import { z } from 'zod';

const probeSchema = z.object({
  connectionId: z.string().uuid(),
  modelIds: z.array(z.string().min(1)).min(1).max(STORAGE_LIMITS.MODEL_MANAGER.PROBE_BATCH_CAP),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rl = checkRateLimit(
    `models-probe:${session.user.id}`,
    STORAGE_LIMITS.MODEL_MANAGER.MAX_PROBE_PER_MINUTE,
    60_000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many probe requests. Please wait before testing more models.' },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = probeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: `Invalid request. Provide between 1 and ${STORAGE_LIMITS.MODEL_MANAGER.PROBE_BATCH_CAP} model IDs.` },
      { status: 400 }
    );
  }

  try {
    const res = await probeConnectionModels(
      session.user.id,
      parsed.data.connectionId,
      parsed.data.modelIds
    );
    return NextResponse.json(res);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to probe models.' },
      { status: 400 }
    );
  }
}
