import { describe, it, expect } from 'vitest';
import worker, { fetchAllOrderedRows } from '../worker/index';
import type { Env } from '../worker/types';

describe('Cloudflare Worker API Routes (worker/index.ts)', () => {
  const mockEnv: Env = {
    APP_ID: 'sunshade-learn',
    APP_NAME: 'Blueprint Academy',
    INTERNAL_HEALTH_TOKEN: 'secret-health-token-999',
    ASSETS: {
      fetch: async (_req: Request) => new Response('mock-static-asset', { status: 200 }),
    },
  };

  const mockCtx = {} as ExecutionContext;

  it('GET /api/health returns 200 OK with standardized discovery payload and security headers', async () => {
    const request = new Request('https://learn.sunshade.icu/api/health', {
      method: 'GET',
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(200);

    // Verify standardized health contract
    const data = await response.json() as { status: string; appId: string; uptime: number };
    expect(data.status).toBe('ok');
    expect(data.appId).toBe('sunshade-learn');
    expect(typeof data.uptime).toBe('number');

    // Verify mandatory security headers
    expect(response.headers.get('Strict-Transport-Security')).toBe('max-age=63072000; includeSubDomains; preload');
    expect(response.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(response.headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('Permissions-Policy')).toContain('camera=()');
    expect(response.headers.get('Content-Security-Policy-Report-Only')).toContain('https://auth.sunshade.icu');
    expect(response.headers.get('Content-Security-Policy-Report-Only')).toContain('https://hub.sunshade.icu');
    expect(response.headers.get('Content-Security-Policy')).toBeNull();
  });

  it('GET /api/health includes detailed metrics when internal token is provided', async () => {
    const request = new Request('https://learn.sunshade.icu/api/health', {
      method: 'GET',
      headers: {
        'x-internal-health-token': 'secret-health-token-999',
      },
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(200);

    const data = await response.json() as Record<string, unknown>;
    expect(data.status).toBe('ok');
    expect(data.appName).toBe('Blueprint Academy');
    expect(data.environment).toBe('production');
    expect(data.nodeCompat).toBe(true);
  });

  it('GET /api/learn/export blocks unauthenticated calls with 401', async () => {
    const request = new Request('https://learn.sunshade.icu/api/learn/export', {
      method: 'GET',
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(401);

    const data = await response.json() as { error: string };
    expect(data.error).toMatch(/Unauthorized/);
    expect(response.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
  });

  it('POST /api/learn/check blocks unauthenticated calls with 401', async () => {
    const request = new Request('https://learn.sunshade.icu/api/learn/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', itemId: 'fake-id' }),
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(401);
  });

  it('DELETE /api/learn/ledger blocks unauthenticated calls with 401', async () => {
    const request = new Request('https://learn.sunshade.icu/api/learn/ledger', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'DELETE_MY_LEDGER' }),
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(401);
  });

  it('supports /api/blueprint/* aliased endpoints and blocks unauthenticated calls with 401', async () => {
    const exportReq = new Request('https://learn.sunshade.icu/api/blueprint/export?format=json', {
      method: 'GET',
    });
    const exportRes = await worker.fetch(exportReq, mockEnv, mockCtx);
    expect(exportRes.status).toBe(401);

    const delReq = new Request('https://learn.sunshade.icu/api/blueprint/ledger', {
      method: 'DELETE',
    });
    const delRes = await worker.fetch(delReq, mockEnv, mockCtx);
    expect(delRes.status).toBe(401);

    const checkReq = new Request('https://learn.sunshade.icu/api/blueprint/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start', itemId: 'fake-id' }),
    });
    const checkRes = await worker.fetch(checkReq, mockEnv, mockCtx);
    expect(checkRes.status).toBe(401);
  });

  it('Delegates static requests to env.ASSETS with security headers', async () => {
    const request = new Request('https://learn.sunshade.icu/', {
      method: 'GET',
    });

    const response = await worker.fetch(request, mockEnv, mockCtx);
    expect(response.status).toBe(200);
    const text = await response.text();
    expect(text).toBe('mock-static-asset');
    expect(response.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
  });

  it('fetchAllOrderedRows uses id as secondary sort key so tied timestamps across a 1000-row boundary are neither skipped nor duplicated', async () => {
    const tiedTimestamp = '2026-12-07T00:00:00.000Z';
    const rows = Array.from({ length: 1005 }, (_, index) => ({
      id: `entry-${String(index).padStart(4, '0')}`,
      created_at: index >= 995 && index <= 1004 ? tiedTimestamp : `2026-12-06T00:00:${String(index % 60).padStart(2, '0')}.000Z`,
    }));

    const orderCalls: Array<{ column: string; ascending: boolean }> = [];

    const mockSupabase = {
      from: (_table: string) => {
        const orders: Array<{ column: string; ascending: boolean }> = [];
        const builder = {
          select: (_cols: string) => builder,
          order: (column: string, opts: { ascending: boolean }) => {
            orders.push({ column, ascending: opts.ascending });
            orderCalls.push({ column, ascending: opts.ascending });
            return builder;
          },
          range: async (from: number, to: number) => {
            const sorted = [...rows].sort((a, b) => {
              for (const ord of orders) {
                const av = String((a as Record<string, unknown>)[ord.column] ?? '');
                const bv = String((b as Record<string, unknown>)[ord.column] ?? '');
                if (av !== bv) {
                  return ord.ascending ? av.localeCompare(bv) : bv.localeCompare(av);
                }
              }
              return 0;
            });
            return { data: sorted.slice(from, to + 1), error: null };
          },
        };
        return builder;
      },
    } as unknown as Parameters<typeof fetchAllOrderedRows>[0];

    const result = await fetchAllOrderedRows<{ id: string; created_at: string }>(
      mockSupabase,
      'entries',
      'created_at'
    );

    expect(result.error).toBeNull();
    expect(result.data).toHaveLength(1005);
    const uniqueIds = new Set(result.data.map((r) => r.id));
    expect(uniqueIds.size).toBe(1005);
    expect(orderCalls.slice(0, 2)).toEqual([
      { column: 'created_at', ascending: true },
      { column: 'id', ascending: true },
    ]);
  });
});
