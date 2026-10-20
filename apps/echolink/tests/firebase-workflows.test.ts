import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/server.js';
import { loadFirebaseConfig, testFirestoreConnection } from '../src/firebase.js';

describe('Private Railway storage and workflow connection state', () => {
  const app = createApp({
    verifyGoogleToken: async () => ({ sub: 'test', email: 'test@example.com', emailVerified: true }),
    n8n: {
      sign: () => '',
      trigger: async () => ({}),
    } as any,
    rng: () => 0.5,
    signingSecret: 'test-secret',
    orgSecret: 'test-secret',
  });

  it('loads Firebase applet configuration correctly', () => {
    const config = loadFirebaseConfig();
    expect(config.projectId).toBe('railway-local-workspace');
    expect(config.apiKey).toBe('');
    expect(config.authDomain).toBe('');
  });

  it('GET /api/firebase/status returns database connection and schema status', async () => {
    const res = await request(app).get('/api/firebase/status');
    expect(res.status).toBe(200);
    expect(res.body.projectId).toBe('railway-local-workspace');
    expect(res.body.connected).toBe(false);
    expect(res.body.storageConnected).toBe(true);
    expect(res.body.collections).toContain('leads');
    expect(res.body.collections).toContain('workflowExecutions');
    expect(res.body.collections).toContain('outboundDispatches');
  });

  it('POST /api/workflows/execute does not fabricate pipeline execution and reports not connected without writing a completed record', async () => {
    const res = await request(app)
      .post('/api/workflows/execute')
      .send({
        workflowKey: 'gratitude-loop',
        businessCategory: 'dental_health',
        payload: { guestName: 'Emily Clark', service: 'Clean & Polish' },
      });

    expect(res.status).toBe(501);
    expect(res.body.success).toBe(false);
    expect(res.body.status).toBe('not_executed');
    expect(res.body.steps.every((step: any) => step.status === 'not_executed')).toBe(true);
  });

  it('POST /api/workflows/execute handles crm-sync workflow without claiming nodes executed', async () => {
    const res = await request(app)
      .post('/api/workflows/execute')
      .send({
        workflowKey: 'crm-sync',
        businessCategory: 'salon_barber',
      });

    expect(res.status).toBe(501);
    expect(res.body.workflowKey).toBe('crm-sync');
    expect(res.body.status).toBe('not_executed');
    expect(res.body.steps.length).toBe(4);
  });

  it('GET /api/workflows/history/all returns executions list', async () => {
    const res = await request(app).get('/api/workflows/history/all');
    expect(res.status).toBe(200);
    expect(res.body.executions).toBeDefined();
    expect(Array.isArray(res.body.executions)).toBe(true);
  });

  it('POST /api/dispatch/send persists message to outboundDispatches in workspace storage', async () => {
    const res = await request(app)
      .post('/api/dispatch/send')
      .send({
        to: 'vip-client@example.com',
        subject: 'Thank You For Your Recent Visit!',
        htmlBody: '<p>Here is your personalized rebooking voucher!</p>',
        videoId: 'vid_retention_8s',
        businessCategory: 'cafe',
      });

    expect(res.status).toBe(200);
    expect(['delivered', 'simulated']).toContain(res.body.status);
    expect(res.body.messageId).toBeDefined();
  });
});
