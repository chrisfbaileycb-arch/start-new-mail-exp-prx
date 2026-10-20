import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createApp } from '../src/server.js';
import { attachBrowserKeys, browserKey } from '../src/browser-keys.js';
import { SendEmailSchema, dispatchEmail } from '../src/dispatch.js';
import { GenerateVideoRequestSchema, startVideoGeneration } from '../src/video-gen.js';
import { saveOutboundDispatchToFirestore, getOutboundDispatchesFromFirestore } from '../src/firebase.js';

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('Private Railway deployment', () => {
  it('requires an owner session for workspace APIs and protects writes', async () => {
    const app = createApp({ ownerPassword: 'test-owner-password' });
    expect((await request(app).get('/health')).status).toBe(200);
    expect((await request(app).get('/welcome')).text).toContain('EchoLink');
    expect((await request(app).get('/api/leads')).status).toBe(401);
    const login = await request(app).post('/owner-login').set('Host', 'workspace.test')
      .set('Origin', 'http://workspace.test').type('form').send({ password: 'test-owner-password' });
    expect(login.status).toBe(303);
    const cookie = String(login.headers['set-cookie'][0]).split(';')[0]!;
    const authorized = await request(app).get('/api/chat/roles').set('Cookie', cookie);
    expect(authorized.status).toBe(200);
    const csv = 'transaction_id,source_pos,business_date,timestamp,gross_sales,net_sales,discounts_applied,adjustments,taxes_collected,tips,payment_method,auth_code,customer_id,modifiers_json,postal_code,promo_code\nowner-test,Manual,2026-10-19,2026-10-19T14:30:00Z,10,10,0,0,0,0,Cash,N/A,test-customer,[],80537,';
    const imported = await request(app).post('/ingest/transactions').set('Cookie', cookie)
      .set('Host', 'workspace.test').set('Origin', 'http://workspace.test').type('text').send(csv);
    expect(imported.status).toBe(200); expect(imported.body.ingested).toBe(1);
    expect((await request(app).post('/api/chat').set('Cookie', cookie).set('Host', 'workspace.test')
      .set('Origin', 'http://evil.test').send({ message: 'test' })).status).toBe(403);
    expect((await request(app).get('/api/leads').set('Cookie', cookie + 'x')).status).toBe(401);
    expect((await request(app).get('/api/leads').set('Cookie', 'echolink_owner=%ZZ')).status).toBe(401);
  });

  it('isolates keys between concurrent requests without an environment fallback', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'backend-key-must-not-be-used');
    const app = express(); app.use(attachBrowserKeys);
    app.get('/test', async (req, res) => {
      await new Promise(resolve => setTimeout(resolve, Number(req.query.delay || 0)));
      res.json({ key: browserKey('gemini') });
    });
    const [a, b, none] = await Promise.all([
      request(app).get('/test?delay=20').set('x-echo-key-gemini', 'key-a'),
      request(app).get('/test').set('x-echo-key-gemini', 'key-b'),
      request(app).get('/test'),
    ]);
    expect(a.body.key).toBe('key-a'); expect(b.body.key).toBe('key-b'); expect(none.body.key).toBe('');
  });

  it('never sends an email for a missing key or a sandbox preview', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    vi.stubEnv('RESEND_API_KEY', 'backend-key-must-not-be-used');
    const input = { recipientEmail: 'owner@example.test', subject: 'Test message', htmlBody: '<p>Test only</p>' };
    const preview = await dispatchEmail(SendEmailSchema.parse(input));
    expect(preview.status).toBe('simulated'); expect(preview.deliverabilityAudit.dkimStatus).toBe('neutral');
    await expect(dispatchEmail(SendEmailSchema.parse({ ...input, provider: 'resend' }))).rejects.toThrow('Connect');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('does not claim video or full-workflow execution', async () => {
    await expect(startVideoGeneration(GenerateVideoRequestSchema.parse({ prompt: 'Test video' }))).rejects.toThrow('not implemented');
    const app = createApp();
    const response = await request(app).post('/api/workflows/execute').send({ workflowKey: 'crm-sync' });
    expect(response.status).toBe(501); expect(response.body.success).toBe(false);
    expect(response.body.steps.every((step: { status: string }) => step.status === 'not_executed')).toBe(true);
  });

  it('reloads dispatch records from the configured volume without persisting key material', async () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'echolink-test-'));
    vi.stubEnv('DATA_DIR', directory);
    try {
      await saveOutboundDispatchToFirestore({ id: 'test-record', recipient: 'owner@example.test', subject: 'Test', bodySnippet: 'Test', businessCategory: 'general', pacingRate: 'manual', spamScore: 0, status: 'simulated', dispatchedAt: new Date().toISOString() });
      expect((await getOutboundDispatchesFromFirestore())[0]?.id).toBe('test-record');
      expect(readFileSync(path.join(directory, '.workspace-records.json'), 'utf8')).not.toContain('apiKey');
    } finally { rmSync(directory, { recursive: true }); }
  });

  it('forwards browser keys only to same-origin API paths and clears them on disconnect', async () => {
    const calls: Array<{ input: unknown; init?: RequestInit }> = [];
    const storage = new Map<string, string>();
    storage.set('echolink-browser-session-keys-v1', JSON.stringify({ gemini: 'test-key' }));
    const window = { fetch: async (input: unknown, init?: RequestInit) => { calls.push({ input, init }); return new Response('{}'); } };
    const context = { window, location: { href: 'https://workspace.test/settings', origin: 'https://workspace.test' }, sessionStorage: { getItem: (key: string) => storage.get(key) || null }, document: { addEventListener() {} }, Request, Response, Headers, URL };
    vm.runInNewContext(readFileSync(path.join(process.cwd(), 'public/js/browser-keys.js'), 'utf8'), context);
    await window.fetch('/api/chat');
    expect(new Headers(calls.at(-1)?.init?.headers).get('x-echo-key-gemini')).toBe('test-key');
    expect(calls.at(-1)?.init?.redirect).toBe('error');
    await window.fetch('https://other.test/api/chat');
    expect(new Headers(calls.at(-1)?.init?.headers).has('x-echo-key-gemini')).toBe(false);
    storage.clear(); await window.fetch('/api/chat');
    expect(new Headers(calls.at(-1)?.init?.headers).has('x-echo-key-gemini')).toBe(false);
  });
});
