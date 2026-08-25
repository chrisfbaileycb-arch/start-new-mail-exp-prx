/**
 * logging.ts — Centralized structured logging and diagnostics utility.
 *
 * Tracks incoming HTTP requests, outbound API calls, status codes, latencies,
 * and system health metrics to streamline deployment debugging and runtime visibility.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogCategory =
  | 'http_request'
  | 'api_call'
  | 'system'
  | 'audit'
  | 'deployment'
  | 'general';

export interface HttpLogContext {
  method: string;
  path: string;
  status?: number;
  durationMs?: number;
  ip?: string;
  userAgent?: string;
  requestId?: string;
  query?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export interface ApiCallLogContext {
  target: string; // e.g. 'n8n', 'google-auth', 'stripe', 'database'
  endpoint: string;
  method?: string;
  status?: number | string;
  durationMs: number;
  success: boolean;
  retries?: number;
  errorDetail?: string;
  requestId?: string;
}

export interface LogErrorDetails {
  name: string;
  message: string;
  stack?: string;
  code?: string | number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  app: string;
  category: LogCategory;
  message: string;
  requestId?: string;
  context?: Record<string, unknown>;
  error?: LogErrorDetails;
  http?: HttpLogContext;
  apiCall?: ApiCallLogContext;
}

export interface LogFilter {
  level?: LogLevel;
  category?: LogCategory;
  requestId?: string;
  search?: string;
  since?: string | Date;
  statusMin?: number;
  statusMax?: number;
  successOnly?: boolean;
  failuresOnly?: boolean;
}

export interface DiagnosticSummary {
  app: string;
  uptimeSeconds: number;
  totalEntries: number;
  countsByLevel: Record<LogLevel, number>;
  countsByCategory: Record<LogCategory, number>;
  http: {
    totalRequests: number;
    success2xx: number;
    redirect3xx: number;
    clientError4xx: number;
    serverError5xx: number;
    avgLatencyMs: number;
  };
  apiCalls: {
    totalCalls: number;
    successfulCalls: number;
    failedCalls: number;
    failureRatePercent: number;
    avgLatencyMs: number;
    targets: Record<string, { calls: number; failures: number; avgLatencyMs: number }>;
  };
  recentErrors: Array<{
    timestamp: string;
    message: string;
    category: LogCategory;
    requestId?: string;
  }>;
}

const LEVEL_SEVERITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const DEFAULT_REDACT_KEYS = [
  'authorization',
  'cookie',
  'set-cookie',
  'token',
  'secret',
  'password',
  'key',
  'apikey',
  'api_key',
  'access_token',
  'refreshtoken',
  'refresh_token',
  'privatekey',
  'private_key',
];

export function redactSensitive(
  obj: unknown,
  redactKeys: string[] = DEFAULT_REDACT_KEYS,
  depth = 0,
): unknown {
  if (depth > 5 || obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => redactSensitive(item, redactKeys, depth + 1));
  }

  const result: Record<string, unknown> = {};
  const lowerRedact = redactKeys.map((k) => k.toLowerCase());

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (lowerRedact.some((rk) => key.toLowerCase().includes(rk))) {
      result[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      result[key] = redactSensitive(value, redactKeys, depth + 1);
    } else {
      result[key] = value;
    }
  }
  return result;
}

export class InMemoryLogBuffer {
  private buffer: LogEntry[] = [];
  private readonly maxSize: number;
  private readonly startTime = Date.now();

  constructor(maxSize = 500) {
    this.maxSize = Math.max(10, maxSize);
  }

  public push(entry: LogEntry): void {
    if (this.buffer.length >= this.maxSize) {
      this.buffer.shift();
    }
    this.buffer.push(entry);
  }

  public tail(limit = 50, filter?: LogFilter): LogEntry[] {
    let result = this.buffer;
    if (filter) {
      result = this.applyFilter(result, filter);
    }
    return result.slice(-limit);
  }

  public clear(): void {
    this.buffer = [];
  }

  public size(): number {
    return this.buffer.length;
  }

  public getSummary(app = 'app'): DiagnosticSummary {
    const summary: DiagnosticSummary = {
      app,
      uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
      totalEntries: this.buffer.length,
      countsByLevel: { debug: 0, info: 0, warn: 0, error: 0 },
      countsByCategory: {
        http_request: 0,
        api_call: 0,
        system: 0,
        audit: 0,
        deployment: 0,
        general: 0,
      },
      http: {
        totalRequests: 0,
        success2xx: 0,
        redirect3xx: 0,
        clientError4xx: 0,
        serverError5xx: 0,
        avgLatencyMs: 0,
      },
      apiCalls: {
        totalCalls: 0,
        successfulCalls: 0,
        failedCalls: 0,
        failureRatePercent: 0,
        avgLatencyMs: 0,
        targets: {},
      },
      recentErrors: [],
    };

    let totalHttpDuration = 0;
    let totalApiDuration = 0;

    for (const entry of this.buffer) {
      summary.countsByLevel[entry.level] = (summary.countsByLevel[entry.level] || 0) + 1;
      summary.countsByCategory[entry.category] = (summary.countsByCategory[entry.category] || 0) + 1;

      if (entry.level === 'error') {
        summary.recentErrors.push({
          timestamp: entry.timestamp,
          message: entry.message,
          category: entry.category,
          requestId: entry.requestId,
        });
      }

      if (entry.http) {
        summary.http.totalRequests++;
        const status = entry.http.status || 0;
        if (status >= 200 && status < 300) summary.http.success2xx++;
        else if (status >= 300 && status < 400) summary.http.redirect3xx++;
        else if (status >= 400 && status < 500) summary.http.clientError4xx++;
        else if (status >= 500) summary.http.serverError5xx++;

        if (typeof entry.http.durationMs === 'number') {
          totalHttpDuration += entry.http.durationMs;
        }
      }

      if (entry.apiCall) {
        summary.apiCalls.totalCalls++;
        if (entry.apiCall.success) {
          summary.apiCalls.successfulCalls++;
        } else {
          summary.apiCalls.failedCalls++;
        }

        totalApiDuration += entry.apiCall.durationMs;

        const target = entry.apiCall.target;
        if (!summary.apiCalls.targets[target]) {
          summary.apiCalls.targets[target] = { calls: 0, failures: 0, avgLatencyMs: 0 };
        }
        const targetStat = summary.apiCalls.targets[target];
        targetStat.calls++;
        if (!entry.apiCall.success) targetStat.failures++;
        targetStat.avgLatencyMs = Math.round(
          (targetStat.avgLatencyMs * (targetStat.calls - 1) + entry.apiCall.durationMs) / targetStat.calls,
        );
      }
    }

    if (summary.http.totalRequests > 0) {
      summary.http.avgLatencyMs = Math.round(totalHttpDuration / summary.http.totalRequests);
    }
    if (summary.apiCalls.totalCalls > 0) {
      summary.apiCalls.avgLatencyMs = Math.round(totalApiDuration / summary.apiCalls.totalCalls);
      summary.apiCalls.failureRatePercent = +(
        (summary.apiCalls.failedCalls / summary.apiCalls.totalCalls) *
        100
      ).toFixed(1);
    }

    summary.recentErrors = summary.recentErrors.slice(-10);
    return summary;
  }

  private applyFilter(entries: LogEntry[], filter: LogFilter): LogEntry[] {
    return entries.filter((e) => {
      if (filter.level && e.level !== filter.level) return false;
      if (filter.category && e.category !== filter.category) return false;
      if (filter.requestId && e.requestId !== filter.requestId) return false;
      if (filter.since) {
        const sinceMs = new Date(filter.since).getTime();
        if (new Date(e.timestamp).getTime() < sinceMs) return false;
      }
      if (filter.statusMin !== undefined && e.http?.status && e.http.status < filter.statusMin) {
        return false;
      }
      if (filter.statusMax !== undefined && e.http?.status && e.http.status > filter.statusMax) {
        return false;
      }
      if (filter.successOnly) {
        if (e.apiCall && !e.apiCall.success) return false;
        if (e.http && e.http.status && e.http.status >= 400) return false;
      }
      if (filter.failuresOnly) {
        const isFailure =
          e.level === 'error' ||
          (e.apiCall && !e.apiCall.success) ||
          (e.http && e.http.status && e.http.status >= 400);
        if (!isFailure) return false;
      }
      if (filter.search) {
        const q = filter.search.toLowerCase();
        const msgMatch = e.message.toLowerCase().includes(q);
        const pathMatch = e.http?.path.toLowerCase().includes(q);
        const targetMatch = e.apiCall?.target.toLowerCase().includes(q);
        if (!msgMatch && !pathMatch && !targetMatch) return false;
      }
      return true;
    });
  }
}

export interface LoggerOptions {
  app?: string;
  minLevel?: LogLevel;
  sink?: (entry: LogEntry) => void;
  bufferSize?: number;
  redactKeys?: string[];
  clock?: () => Date;
  idGenerator?: () => string;
}

export class CentralLogger {
  public readonly app: string;
  private readonly minLevel: LogLevel;
  private readonly sink: (entry: LogEntry) => void;
  private readonly buffer: InMemoryLogBuffer;
  private readonly redactKeys: string[];
  private readonly clock: () => Date;
  private readonly idGen: () => string;
  private readonly baseContext: Record<string, unknown>;

  constructor(opts: LoggerOptions = {}, baseContext: Record<string, unknown> = {}) {
    this.app = opts.app ?? process.env.APP_NAME ?? 'app';
    this.minLevel = opts.minLevel ?? (process.env.LOG_LEVEL as LogLevel) ?? 'info';
    this.sink = opts.sink ?? CentralLogger.defaultConsoleSink;
    this.buffer = new InMemoryLogBuffer(opts.bufferSize ?? 500);
    this.redactKeys = opts.redactKeys ?? DEFAULT_REDACT_KEYS;
    this.clock = opts.clock ?? (() => new Date());
    this.idGen = opts.idGenerator ?? CentralLogger.defaultIdGen;
    this.baseContext = baseContext;
  }

  private static defaultIdGen(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  private static defaultConsoleSink(entry: LogEntry): void {
    const formatted = `[${entry.timestamp}] [${entry.level.toUpperCase()}] [${entry.app}] [${entry.category}] ${entry.message}`;
    if (entry.level === 'error') {
      console.error(formatted, entry.error ?? '', entry.context ?? '');
    } else if (entry.level === 'warn') {
      console.warn(formatted, entry.context ?? '');
    } else if (entry.level === 'debug') {
      console.debug(formatted, entry.context ?? '');
    } else {
      console.log(formatted, entry.context ?? '');
    }
  }

  private shouldLog(level: LogLevel): boolean {
    return LEVEL_SEVERITY[level] >= LEVEL_SEVERITY[this.minLevel];
  }

  private emit(
    level: LogLevel,
    category: LogCategory,
    message: string,
    extra?: {
      requestId?: string;
      context?: Record<string, unknown>;
      error?: unknown;
      http?: HttpLogContext;
      apiCall?: ApiCallLogContext;
    },
  ): LogEntry {
    const entry: LogEntry = {
      id: this.idGen(),
      timestamp: this.clock().toISOString(),
      level,
      app: this.app,
      category,
      message,
      requestId: extra?.requestId ?? (this.baseContext.requestId as string | undefined),
    };

    if (this.baseContext && Object.keys(this.baseContext).length > 0) {
      entry.context = { ...(this.baseContext as Record<string, unknown>) };
    }

    if (extra?.context) {
      const sanitized = redactSensitive(extra.context, this.redactKeys) as Record<string, unknown>;
      entry.context = { ...(entry.context ?? {}), ...sanitized };
    }

    if (extra?.error) {
      if (extra.error instanceof Error) {
        entry.error = {
          name: extra.error.name,
          message: extra.error.message,
          stack: extra.error.stack,
          code: (extra.error as Error & { code?: string | number }).code,
        };
      } else {
        entry.error = {
          name: 'Error',
          message: String(extra.error),
        };
      }
    }

    if (extra?.http) {
      entry.http = redactSensitive(extra.http, this.redactKeys) as HttpLogContext;
    }

    if (extra?.apiCall) {
      entry.apiCall = redactSensitive(extra.apiCall, this.redactKeys) as ApiCallLogContext;
    }

    this.buffer.push(entry);

    if (this.shouldLog(level)) {
      this.sink(entry);
    }

    return entry;
  }

  public debug(message: string, context?: Record<string, unknown>): LogEntry {
    return this.emit('debug', 'general', message, { context });
  }

  public info(message: string, context?: Record<string, unknown>): LogEntry {
    return this.emit('info', 'general', message, { context });
  }

  public warn(message: string, context?: Record<string, unknown>): LogEntry {
    return this.emit('warn', 'general', message, { context });
  }

  public error(message: string, error?: unknown, context?: Record<string, unknown>): LogEntry {
    return this.emit('error', 'general', message, { error, context });
  }

  /**
   * Records an incoming HTTP request and its response status/duration.
   */
  public logHttpRequest(http: HttpLogContext, message?: string): LogEntry {
    const status = http.status ?? 200;
    let level: LogLevel = 'info';
    if (status >= 500) {
      level = 'error';
    } else if (status >= 400) {
      level = 'warn';
    }

    const desc =
      message ??
      `HTTP ${http.method.toUpperCase()} ${http.path} -> ${status} (${http.durationMs ?? 0}ms)`;

    return this.emit(level, 'http_request', desc, {
      requestId: http.requestId,
      http,
    });
  }

  /**
   * Records an outbound or internal API call execution status.
   */
  public logApiCall(apiCall: ApiCallLogContext, message?: string): LogEntry {
    const level: LogLevel = apiCall.success ? 'info' : 'error';
    const statusStr = apiCall.status !== undefined ? ` [status: ${apiCall.status}]` : '';
    const desc =
      message ??
      `API ${apiCall.target} ${apiCall.method ? apiCall.method.toUpperCase() + ' ' : ''}${apiCall.endpoint}${statusStr} -> ${
        apiCall.success ? 'SUCCESS' : 'FAILED'
      } (${apiCall.durationMs}ms)`;

    return this.emit(level, 'api_call', desc, {
      requestId: apiCall.requestId,
      apiCall,
    });
  }

  /**
   * Creates a scoped child logger with persistent context (e.g. requestId, module name).
   */
  public child(childContext: Record<string, unknown>): CentralLogger {
    const mergedContext = { ...this.baseContext, ...childContext };
    const child = new CentralLogger(
      {
        app: this.app,
        minLevel: this.minLevel,
        sink: this.sink,
        redactKeys: this.redactKeys,
        clock: this.clock,
        idGenerator: this.idGen,
      },
      mergedContext,
    );
    // Share the same buffer instance so diagnostics remain centralized
    (child as unknown as { buffer: InMemoryLogBuffer }).buffer = this.buffer;
    return child;
  }

  public getBuffer(): InMemoryLogBuffer {
    return this.buffer;
  }

  public getDiagnostics(): DiagnosticSummary {
    return this.buffer.getSummary(this.app);
  }

  public getRecentLogs(limit = 50, filter?: LogFilter): LogEntry[] {
    return this.buffer.tail(limit, filter);
  }

  public clearLogs(): void {
    this.buffer.clear();
  }
}

/**
 * Tracks an async API call automatically, capturing duration, response status,
 * retries, and errors with full structured diagnostics.
 */
export async function trackApiCall<T>(
  logger: CentralLogger,
  meta: {
    target: string;
    endpoint: string;
    method?: string;
    requestId?: string;
    retries?: number;
  },
  fn: () => Promise<T>,
): Promise<T> {
  const start = Date.now();
  try {
    const result = await fn();
    const durationMs = Date.now() - start;

    // Check if result is a standard response object with status
    let status: number | undefined;
    if (result && typeof result === 'object' && 'status' in result && typeof (result as { status: unknown }).status === 'number') {
      status = (result as { status: number }).status;
    } else {
      status = 200;
    }

    logger.logApiCall({
      target: meta.target,
      endpoint: meta.endpoint,
      method: meta.method,
      status,
      durationMs,
      success: true,
      retries: meta.retries,
      requestId: meta.requestId,
    });

    return result;
  } catch (err: unknown) {
    const durationMs = Date.now() - start;
    let status: number | string = 'ERROR';
    let errorDetail = 'Unknown error';

    if (err && typeof err === 'object') {
      const e = err as { status?: number; statusCode?: number; code?: string; message?: string };
      if (typeof e.status === 'number') status = e.status;
      else if (typeof e.statusCode === 'number') status = e.statusCode;
      else if (e.code) status = e.code;
      errorDetail = e.message || String(err);
    } else if (typeof err === 'string') {
      errorDetail = err;
    }

    logger.logApiCall({
      target: meta.target,
      endpoint: meta.endpoint,
      method: meta.method,
      status,
      durationMs,
      success: false,
      retries: meta.retries,
      errorDetail,
      requestId: meta.requestId,
    });

    throw err;
  }
}

/**
 * Express-compatible request logging middleware.
 */
export interface RequestLoggerMiddlewareOptions {
  headerRequestIdKey?: string;
  skipPaths?: string[];
}

export function createRequestLoggingMiddleware(
  logger: CentralLogger,
  options: RequestLoggerMiddlewareOptions = {},
) {
  const reqIdHeader = options.headerRequestIdKey?.toLowerCase() ?? 'x-request-id';
  const skipPaths = new Set(options.skipPaths ?? ['/favicon.ico']);

  return (
    req: {
      method: string;
      path?: string;
      url?: string;
      headers: Record<string, string | string[] | undefined>;
      query?: Record<string, unknown>;
      ip?: string;
      socket?: { remoteAddress?: string };
      log?: CentralLogger;
    },
    res: {
      statusCode?: number;
      getHeader?: (name: string) => unknown;
      setHeader?: (name: string, value: string) => void;
      on?: (event: string, cb: () => void) => void;
    },
    next: (err?: unknown) => void,
  ): void => {
    const path = req.path || req.url || '/';
    if (skipPaths.has(path)) {
      return next();
    }

    const start = Date.now();
    const existingId = req.headers[reqIdHeader];
    const requestId =
      typeof existingId === 'string'
        ? existingId
        : Array.isArray(existingId)
          ? existingId[0]
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

    if (res.setHeader) {
      res.setHeader('X-Request-Id', requestId);
    }

    const reqLogger = logger.child({ requestId, path, method: req.method });
    req.log = reqLogger;

    const userAgent =
      typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const ip = req.ip || req.socket?.remoteAddress;

    if (typeof res.on === 'function') {
      res.on('finish', () => {
        const durationMs = Date.now() - start;
        const status = res.statusCode || 200;

        logger.logHttpRequest({
          method: req.method,
          path,
          status,
          durationMs,
          ip,
          userAgent,
          requestId,
        });
      });
    }

    next();
  };
}

export function createLogger(opts?: LoggerOptions): CentralLogger {
  return new CentralLogger(opts);
}

export const defaultLogger = createLogger({ app: 'expo-mail-proxy' });
