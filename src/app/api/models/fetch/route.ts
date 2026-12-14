import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/ratelimit';
import { STORAGE_LIMITS } from '@/config/limits';
import { fetchAndMergeConnectionModels } from '@/lib/models/service';
import { z } from 'zod';

const fetchSchema = z.object({
  connectionId: z.string().uuid(),
  forceRefresh: z.boolean().optional(),
  browserRawModels: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        owned_by: z.string().optional(),
        context_length: z.number().optional(),
        context_window: z.number().optional(),
      })
    )
    .optional(),
});

function classifyFetchErrorCategory(message: string): {
  category: 'invalid_key' | 'no_permission' | 'rate_limited' | 'provider_down' | 'network';
  status: number;
} {
  const lower = message.toLowerCase();
  if (lower.includes('401') || lower.includes('invalid api key') || lower.includes('unauthorized') || lower.includes('api key not valid')) {
    return { category: 'invalid_key', status: 400 };
  }
  if (lower.includes('403') || lower.includes('permission') || lower.includes('not eligible')) {
    return { category: 'no_permission', status: 403 };
  }
  if (lower.includes('429') || lower.includes('rate limit') || lower.includes('quota')) {
    return { category: 'rate_limited', status: 429 };
  }
  if (lower.includes('500') || lower.includes('502') || lower.includes('503') || lower.includes('504')) {
    return { category: 'provider_down', status: 502 };
  }
  return { category: 'network', status: 500 };
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rl = checkRateLimit(
    `models-fetch:${session.user.id}`,
    STORAGE_LIMITS.MODEL_MANAGER.MAX_FETCH_PER_MINUTE,
    60_000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many model fetch requests. Please wait a moment.', category: 'rate_limited' },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = fetchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  try {
    const result = await fetchAndMergeConnectionModels(session.user.id, parsed.data.connectionId, {
      forceRefresh: parsed.data.forceRefresh,
      browserRawModels: parsed.data.browserRawModels,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch models.';
    const { category, status } = classifyFetchErrorCategory(message);
    return NextResponse.json({ error: message, category }, { status });
  }
}
