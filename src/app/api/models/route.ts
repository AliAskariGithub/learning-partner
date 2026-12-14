import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getUserConnections } from '@/app/app/connection-actions';
import { listUserConnectionModels } from '@/lib/models/service';
import { ModelPurpose } from '@/db/schema';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const connectionId = searchParams.get('connectionId') || undefined;
  const selectedOnly = searchParams.get('selectedOnly') === 'true';
  const purpose = (searchParams.get('purpose') as ModelPurpose | null) || undefined;

  const [connections, models] = await Promise.all([
    getUserConnections(),
    listUserConnectionModels(session.user.id, { connectionId, selectedOnly, purpose }),
  ]);

  return NextResponse.json({ connections, models });
}
