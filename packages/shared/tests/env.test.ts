import { describe, it, expect, vi } from 'vitest';
import {
  validateEnv,
  EnvValidationError,
  BETA_ENV,
  looksLikePlaceholder,
  N8nClient,
  InternalDispatcher,
  type N8nTriggerFailure,
  type EnvRequirement,
} from '../src/index.js';

describe('env validation (fail fast for configured requirements)', () => {
  const customRequirements: EnvRequirement[] = [
    { name: 'GOOGLE_CLIENT_IDS' },
    { name: 'CUSTOM_ENDPOINT', https: true, notPlaceholder: true },
    { name: 'DATA_DIR' },
  ];

  const good = {
    GOOGLE_CLIENT_IDS: '123-abc.apps.googleusercontent.com',
    CUSTOM_ENDPOINT: 'https://api.expoproxy.app',
    DATA_DIR: '/var/lib/expo-proxy',
  };

  const all = [...BETA_ENV.googleAuth(), ...BETA_ENV.n8n(), ...BETA_ENV.dataDir()];

  it('passes with a complete real configuration', () => {
    const out = validateEnv(all, good);
    expect(out['DATA_DIR']).toBe(good.DATA_DIR);
  });

  it('empty GOOGLE_CLIENT_IDS is fatal', () => {
    expect(() => validateEnv(all, { ...good, GOOGLE_CLIENT_IDS: '' })).toThrow(EnvValidationError);
    expect(() => validateEnv(all, { ...good, GOOGLE_CLIENT_IDS: '   ' })).toThrow(/GOOGLE_CLIENT_IDS/);
  });

  it('custom required field missing is fatal when configured', () => {
    expect(() => validateEnv(customRequirements, { ...good, CUSTOM_ENDPOINT: undefined })).toThrow(
      /CUSTOM_ENDPOINT/,
    );
  });

  it('placeholder and non-https custom URL values are fatal', () => {
    expect(() =>
      validateEnv(customRequirements, { ...good, CUSTOM_ENDPOINT: 'https://example.app.test' }),
    ).toThrow(/placeholder/);
    expect(() =>
      validateEnv(customRequirements, { ...good, CUSTOM_ENDPOINT: 'https://localhost:8000' }),
    ).toThrow(/placeholder/);
    expect(() =>
      validateEnv(customRequirements, { ...good, CUSTOM_ENDPOINT: 'http://real.custom.app' }),
    ).toThrow(/https/);
  });

  it('reports ALL problems in one error', () => {
    try {
      validateEnv(customRequirements, {});
      expect.unreachable();
    } catch (e) {
      const err = e as EnvValidationError;
      expect(err.problems.length).toBe(3);
    }
  });

  it('placeholder detector catches the usual suspects, passes real values', () => {
    for (const bad of [
      'https://localhost:5678',
      'https://example.com/x',
      'PLACEHOLDER_TOAST',
      'changeme',
    ]) {
      expect(looksLikePlaceholder(bad), bad).toBe(true);
    }
    expect(looksLikePlaceholder('https://signal-f.app.n8n.cloud')).toBe(false);
    expect(looksLikePlaceholder('hello@signalfholdings.com')).toBe(false);
  });
});

describe('workflow dispatcher & direct internal execution', () => {
  it('invokes the structured failure hook on HTTP failure and network error when custom fetchImpl is provided', async () => {
    const failures: N8nTriggerFailure[] = [];
    const client = new N8nClient({
      baseUrl: 'https://signal-f.app.n8n.cloud',
      signingSecret: 's',
      onTriggerFailure: (f) => failures.push(f),
      fetchImpl: (async () => new Response('nope', { status: 503 })) as typeof fetch,
    });
    await expect(client.trigger('echolink-crm-sync', { x: 1 }, { critical: true })).rejects.toThrow();

    const netClient = new N8nClient({
      baseUrl: 'https://signal-f.app.n8n.cloud',
      signingSecret: 's',
      onTriggerFailure: (f) => failures.push(f),
      fetchImpl: (async () => {
        throw new Error('ECONNRESET');
      }) as unknown as typeof fetch,
    });
    await expect(netClient.trigger('ops-telemetry', {})).rejects.toThrow();

    expect(failures).toHaveLength(2);
    expect(failures[0]).toMatchObject({
      workflowPath: 'echolink-crm-sync',
      message: 'http_503',
      critical: true,
    });
    expect(failures[1]).toMatchObject({
      workflowPath: 'ops-telemetry',
      critical: false,
    });
    expect(failures[1].message).toContain('ECONNRESET');
  });

  it('successful external triggers do not invoke the failure hook', async () => {
    const hook = vi.fn();
    const client = new N8nClient({
      baseUrl: 'https://signal-f.app.n8n.cloud',
      signingSecret: 's',
      onTriggerFailure: hook,
      fetchImpl: (async () => new Response('{}', { status: 200 })) as typeof fetch,
    });
    await client.trigger('staffwise-onboarding-sms', {});
    expect(hook).not.toHaveBeenCalled();
  });

  it('internal dispatcher executes in-process with zero network requirements', async () => {
    const dispatched: any[] = [];
    const internal = new InternalDispatcher({
      onDispatch: (evt) => dispatched.push(evt),
    });

    const result = await internal.trigger('echolink-crm-sync', { leadId: 'lead-1' });
    expect(result).toMatchObject({
      ok: true,
      workflow: 'echolink-crm-sync',
      mode: 'internal_direct',
    });
    expect(dispatched).toHaveLength(1);
    expect(dispatched[0].workflowPath).toBe('echolink-crm-sync');
  });
});

