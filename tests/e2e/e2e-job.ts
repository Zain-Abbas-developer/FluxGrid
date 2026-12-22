// apps/api/scripts/e2e-job.ts
// Run: npx tsx apps/api/scripts/e2e-job.ts
// Env: API_BASE (default http://localhost), API_PREFIX (default /api/v1)

const API_BASE = process.env.API_BASE ?? 'http://localhost';
const API_PREFIX = process.env.API_PREFIX ?? '/api/v1';

const url = (path: string) => `${API_BASE}${API_PREFIX}${path}`;

const log = (tag: string, msg: string, extra?: unknown) =>
  console.log(`[${tag}] ${msg}`, extra !== undefined ? JSON.stringify(extra, null, 2) : '');

const fail = (msg: string): never => {
  console.error(`\n❌ FAIL: ${msg}\n`);
  process.exit(1);
};

async function req(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(url(path), {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    /* non-json */
  }
  return { status: res.status, ok: res.ok, body: parsed, raw: text };
}

async function main() {
  const suffix = Date.now().toString(36);
  const email = `e2e_${suffix}@example.com`;
  const password = 'Test1234!';

  // 1) Register (creates org + user, returns tokens)
  log('1/6', 'Registering user', { email });
  const reg = await req('POST', '/auth/register', {
    name: 'E2E Tester',
    email,
    password,
    organizationName: `E2E Org ${suffix}`,
  });
  if (!reg.ok) fail(`register failed: ${reg.status} ${reg.raw}`);

  const regData = reg.body?.data ?? {};
  const token =
    regData.accessToken ??
    regData.token ??
    regData.access_token ??
    regData.tokens?.access ??
    regData.tokens?.accessToken;
  if (!token) fail(`no token in register response: ${JSON.stringify(regData)}`);
  const organizationId =
    regData.organizationId ?? regData.organization?.id ?? regData.user?.organizationId;
  log('1/6', '✓ registered', { tokenPrefix: token.slice(0, 12) + '…', organizationId });

  // 2) Confirm identity via /auth/me or /users/me (fallback to skip)
  log('2/6', 'Checking identity endpoint');
  const me = await req('GET', '/auth/me', undefined, token);
  if (me.ok) log('2/6', '✓ /auth/me', me.body?.data);
  else log('2/6', '⚠ /auth/me not available, continuing', { status: me.status });

  // 3) Submit job (type=compute → queue=compute, priority=5 → NORMAL)
  const jobPayload = { x: 1, y: 2, operation: 'add' }; // adjust after seeing compute.processor.ts
  log('3/6', 'Submitting job', { type: 'compute', priority: 5, jobPayload });

  const create = await req(
    'POST',
    '/jobs',
    {
      name: `e2e-compute-${suffix}`,
      type: 'compute',
      payload: jobPayload,
      priority: 5,
      maxRetries: 2,
      timeout: 30000,
    },
    token,
  );
  if (!create.ok) fail(`create job failed: ${create.status} ${create.raw}`);

  const job = create.body?.data ?? {};
  const jobId: string = job.id ?? job._id;
  if (!jobId) fail(`no job id in response: ${JSON.stringify(job)}`);
  log('3/6', '✓ job submitted', {
    jobId,
    queueName: job.queueName,
    priority: job.priority,
    status: job.status,
    maxAttempts: job.maxAttempts,
  });

  // assertion: queue should be "compute"
  if (job.queueName !== 'compute') fail(`expected queueName=compute, got ${job.queueName}`);
  if (job.priority !== 'NORMAL') fail(`expected priority=NORMAL, got ${job.priority}`);

  // 4) Poll job status
  log('4/6', 'Polling job status (max 45s)');
  const terminal = new Set(['COMPLETED', 'FAILED', 'CANCELLED']);
  const deadline = Date.now() + 45_000;
  let lastStatus = '';
  let finalJob: any = null;

  while (Date.now() < deadline) {
    const g = await req('GET', `/jobs/${jobId}`, undefined, token);
    if (!g.ok) fail(`poll failed: ${g.status} ${g.raw}`);
    const cur = g.body?.data ?? {};
    finalJob = cur;

    if (cur.status !== lastStatus) {
      log('4/6', `status → ${cur.status}`, {
        attempts: cur.attempts,
        startedAt: cur.startedAt,
        completedAt: cur.completedAt,
        workerId: cur.workerId,
      });
      lastStatus = cur.status;
    }
    if (terminal.has(cur.status)) break;
    await new Promise((r) => setTimeout(r, 1000));
  }

  if (!finalJob || !terminal.has(finalJob.status)) {
    fail(`job did not reach terminal state within 45s. last=${finalJob?.status}`);
  }

  // 5) Assert result
  log('5/6', 'Final job state', {
    status: finalJob.status,
    attempts: finalJob.attempts,
    result: finalJob.result,
    error: finalJob.error,
    startedAt: finalJob.startedAt,
    completedAt: finalJob.completedAt,
    workerId: finalJob.workerId,
  });

  if (finalJob.status !== 'COMPLETED') {
    fail(`job ended in ${finalJob.status}, error=${JSON.stringify(finalJob.error)}`);
  }
  if (!finalJob.result) fail('job COMPLETED but result is null/empty');

  // 6) Statistics sanity
  log('6/6', 'Checking /jobs/statistics');
  const stats = await req('GET', '/jobs/statistics', undefined, token);
  if (stats.ok) log('6/6', '✓ statistics', stats.body?.data);

  console.log('\n✅ E2E PASSED — API → Redis → Worker → Python → result verified\n');
}

main().catch((e) => {
  console.error('Unhandled error:', e);
  process.exit(1);
});
