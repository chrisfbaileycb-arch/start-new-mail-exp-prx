import { describe, it, expect, vi } from 'vitest';
import {
  createLogger,
  CentralLogger,
  InMemoryLogBuffer,
  redactSensitive,
  trackApiCall,
  createRequestLoggingMiddleware,
  type LogEntry,
} from '../src/index.js';

describe('Centralized Logger and Diagnostics', () => {
  it('creates log entries with correct levels and structure', () => {
    const sinkLogs: LogEntry[] = [];
    const logger = createLogger({
      app: 'test-app',
      minLevel: 'debug',
      sink: (e) => sinkLogs.push(e),
      clock: () => new Date('2026-08-25T12:00:00Z'),
    });

    const debugEntry = logger.debug('Debug details', { foo: 'bar' });
    const infoEntry = logger.info('System online');
    const warnEntry = logger.warn('High memory usage', { usage: 85 });
    const errorEntry = logger.error('Service timeout', new Error('Connection reset'), { code: 'ETIMEDOUT' });

    expect(sinkLogs.length).toBe(4);
    expect(debugEntry.level).toBe('debug');
    expect(infoEntry.level).toBe('info');
    expect(warnEntry.level).toBe('warn');
    expect(errorEntry.level).toBe('error');
    expect(errorEntry.error?.message).toBe('Connection reset');
    expect(errorEntry.app).toBe('test-app');
    expect(errorEntry.timestamp).toBe('2026-08-25T12:00:00.000Z');
  });

  it('respects minLevel filtering on the sink but stores in buffer', () => {
    const sinkLogs: LogEntry[] = [];
    const logger = createLogger({
      app: 'test-app',
      minLevel: 'warn',
      sink: (e) => sinkLogs.push(e),
    });

    logger.debug('Ignore me');
    logger.info('Ignore me too');
    logger.warn('Careful here');
    logger.error('Critical problem');

    expect(sinkLogs.length).toBe(2);
    expect(sinkLogs.map((l) => l.level)).toEqual(['warn', 'error']);

    // Buffer captures all entries for diagnostics
    const buffered = logger.getRecentLogs(10);
    expect(buffered.length).toBe(4);
  });

  it('redacts sensitive headers, tokens, passwords and credentials', () => {
    const raw = {
      user: 'alice',
      password: 'super-secret-password',
      authorization: 'Bearer eyJhbGciOi...',
      apiKey: 'xyz-999-sec',
      nested: {
        token: 'secret-token-123',
        safeData: 'visible',
      },
    };

    const redacted = redactSensitive(raw) as any;
    expect(redacted.user).toBe('alice');
    expect(redacted.password).toBe('[REDACTED]');
    expect(redacted.authorization).toBe('[REDACTED]');
    expect(redacted.apiKey).toBe('[REDACTED]');
    expect(redacted.nested.token).toBe('[REDACTED]');
    expect(redacted.nested.safeData).toBe('visible');
  });

  it('maintains child logger context with shared ring buffer', () => {
    const logger = createLogger({ app: 'main-app', minLevel: 'info', sink: () => {} });
    const reqLogger = logger.child({ requestId: 'req-456', tenant: 'tenant-a' });

    reqLogger.info('Handling order', { orderId: 99 });

    const logs = logger.getRecentLogs(10);
    expect(logs.length).toBe(1);
    expect(logs[0].requestId).toBe('req-456');
    expect(logs[0].context?.tenant).toBe('tenant-a');
    expect(logs[0].context?.orderId).toBe(99);
  });

  it('logs incoming HTTP requests and categorizes status codes', () => {
    const logger = createLogger({ app: 'api-gateway', sink: () => {} });

    logger.logHttpRequest({
      method: 'GET',
      path: '/api/v1/status',
      status: 200,
      durationMs: 15,
      ip: '127.0.0.1',
    });

    logger.logHttpRequest({
      method: 'POST',
      path: '/api/v1/checkout',
      status: 400,
      durationMs: 45,
    });

    logger.logHttpRequest({
      method: 'POST',
      path: '/api/v1/sync',
      status: 503,
      durationMs: 1200,
    });

    const logs = logger.getRecentLogs();
    expect(logs[0].level).toBe('info');
    expect(logs[1].level).toBe('warn');
    expect(logs[2].level).toBe('error');

    const summary = logger.getDiagnostics();
    expect(summary.http.totalRequests).toBe(3);
    expect(summary.http.success2xx).toBe(1);
    expect(summary.http.clientError4xx).toBe(1);
    expect(summary.http.serverError5xx).toBe(1);
  });

  it('tracks API call statuses and latencies via trackApiCall helper', async () => {
    const logger = createLogger({ app: 'worker', sink: () => {} });

    // Successful API call
    const result = await trackApiCall(
      logger,
      { target: 'n8n', endpoint: '/webhook/lead-created', method: 'POST' },
      async () => {
        return { status: 200, leadId: 'lead_123' };
      },
    );
    expect(result.leadId).toBe('lead_123');

    // Failed API call
    await expect(
      trackApiCall(
        logger,
        { target: 'stripe', endpoint: '/v1/charges', method: 'POST' },
        async () => {
          const err = new Error('Card declined') as any;
          err.status = 402;
          throw err;
        },
      ),
    ).rejects.toThrow('Card declined');

    const diag = logger.getDiagnostics();
    expect(diag.apiCalls.totalCalls).toBe(2);
    expect(diag.apiCalls.successfulCalls).toBe(1);
    expect(diag.apiCalls.failedCalls).toBe(1);
    expect(diag.apiCalls.targets['n8n']?.calls).toBe(1);
    expect(diag.apiCalls.targets['stripe']?.failures).toBe(1);
  });

  it('filters log tail results by level, category, and failure conditions', () => {
    const buffer = new InMemoryLogBuffer(100);
    const logger = new CentralLogger({ sink: () => {} });
    (logger as any).buffer = buffer;

    logger.info('Normal step', { step: 1 });
    logger.logHttpRequest({ method: 'GET', path: '/health', status: 200, durationMs: 2 });
    logger.logHttpRequest({ method: 'POST', path: '/login', status: 401, durationMs: 10 });
    logger.logApiCall({ target: 'auth0', endpoint: '/oauth/token', durationMs: 200, success: false });

    const failures = logger.getRecentLogs(50, { failuresOnly: true });
    expect(failures.length).toBe(2);

    const httpOnly = logger.getRecentLogs(50, { category: 'http_request' });
    expect(httpOnly.length).toBe(2);

    const searchHits = logger.getRecentLogs(50, { search: 'auth0' });
    expect(searchHits.length).toBe(1);
    expect(searchHits[0].apiCall?.target).toBe('auth0');
  });

  it('provides express request logging middleware', () => {
    const logger = createLogger({ app: 'web-server', sink: () => {} });
    const middleware = createRequestLoggingMiddleware(logger);

    let finishCallback: (() => void) | null = null;
    const req: any = {
      method: 'GET',
      path: '/api/leads',
      headers: { 'user-agent': 'Vitest/2.0' },
    };
    const res: any = {
      statusCode: 200,
      setHeader: vi.fn(),
      on: (_evt: string, cb: () => void) => {
        finishCallback = cb;
      },
    };
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.setHeader).toHaveBeenCalledWith('X-Request-Id', expect.any(String));
    expect(req.log).toBeDefined();

    // Trigger response finish
    expect(finishCallback).not.toBeNull();
    finishCallback!();

    const logs = logger.getRecentLogs(10, { category: 'http_request' });
    expect(logs.length).toBe(1);
    expect(logs[0].http?.path).toBe('/api/leads');
    expect(logs[0].http?.status).toBe(200);
    expect(logs[0].http?.userAgent).toBe('Vitest/2.0');
  });
});
