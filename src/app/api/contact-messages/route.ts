import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { z } from 'zod';
import { ApiError, apiClient } from '@/lib/api/client';
import type { User } from '@/types/user';

const directory = resolve(process.env.CONTACT_MESSAGES_DIR || '.contact-messages');
const messageSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  phone: z.string().trim().min(7).max(24).regex(/^[+\d().\s-]+$/),
  subject: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(4000),
});
const noStore = { 'Cache-Control': 'no-store' };
const pageSize = 25;

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length'));
  if (contentLength > 24000) return Response.json({ message: 'Message is too large.' }, { status: 413 });
  const result = messageSchema.safeParse(await request.json().catch(() => null));
  if (!result.success) {
    return Response.json({ message: 'Check your name, email, phone, subject and message.' }, { status: 400 });
  }

  const date = new Date();
  const id = `${date.getTime()}-${randomUUID()}`;
  const temporary = join(directory, `${id}.tmp`);
  try {
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await writeFile(temporary, JSON.stringify({ id, createdAt: date.toISOString(), ...result.data }), { flag: 'wx', mode: 0o600 });
    await rename(temporary, join(directory, `${id}.json`));
    return Response.json({ id }, { status: 201 });
  } catch {
    await unlink(temporary).catch(() => {});
    return Response.json({ message: 'Could not save your message. Please try again.' }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return Response.json({ message: 'Sign in as an administrator.' }, { status: 401, headers: noStore });
  }

  try {
    const { data } = await apiClient<{ user: User }>('/auth/user', {
      headers: { Authorization: authorization },
      signal: AbortSignal.timeout(8000),
    });
    if (data?.user?.role !== 'admin') {
      return Response.json({ message: 'Administrator access required.' }, { status: 403, headers: noStore });
    }
  } catch (error) {
    const status = error instanceof ApiError && [401, 403].includes(error.statusCode) ? error.statusCode : 503;
    return Response.json({ message: 'Could not verify administrator access.' }, { status, headers: noStore });
  }

  const rawPage = Number(new URL(request.url).searchParams.get('page') || 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  try {
    const files = await readdir(directory).catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });
    const entries = files.filter((file) => /^\d+-[a-f0-9-]{36}\.json$/i.test(file)).sort().reverse();
    const messages = await Promise.all(entries.slice((page - 1) * pageSize, page * pageSize)
      .map(async (file) => JSON.parse(await readFile(join(directory, file), 'utf8'))));
    return Response.json({ messages, lastPage: Math.max(1, Math.ceil(entries.length / pageSize)) }, { headers: noStore });
  } catch {
    return Response.json({ message: 'Could not load contact messages.' }, { status: 503, headers: noStore });
  }
}
