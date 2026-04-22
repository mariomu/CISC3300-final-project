import type { ResultSetHeader } from 'mysql2';
import { NextResponse } from 'next/server';
import { getPool } from '@/db';
import { commissionSchema } from '@/lib/commission-schema';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON data' }, { status: 400 });
  }

  const parsed = commissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Missing or invalid required fields: name, email, and description are required.' },
      { status: 400 },
    );
  }

  const { name, email, description } = parsed.data;

  try {
    const pool = getPool();
    const [header] = await pool.execute<ResultSetHeader>(
      'INSERT INTO commissions (`name`, `email`, `description`, `status`) VALUES (?, ?, ?, ?)',
      [name, email, description, 'pending'],
    );

    return NextResponse.json({
      message: 'Commission request received successfully',
      commission_id: header.insertId,
    });
  } catch (e) {
    console.error('[api/commission]', e);
    const message =
      e instanceof Error ? e.message : 'Failed to save commission request';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
