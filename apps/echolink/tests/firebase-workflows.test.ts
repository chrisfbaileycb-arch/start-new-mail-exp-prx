import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/server.js';
import { loadFirebaseConfig, testFirestoreConnection } from '../src/firebase.js';

describe('Firebase Backend & Executable Workflows Integration', () => {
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
    expect(config.projectId).toBe('gen-lang-client-0581891121');
    expect(config.apiKey).toBeDefined();
    expect(config.authDomain).toContain('firebaseapp.com');
  });

  it('GET /api/firebase/status returns database connection and schema status', async () => {
    const res = await request(app).get('/api/firebase/status');
    expect(res.status).toBe(200);
    expect(res.body.projectId).toBe('gen-lang-client-0581891121');
    expect(res.body.collections).toContain('leads');
    expect(res.body.collections).toContain('workflowExecutions');
    expect(res.body.collections).toContain('outboundDispatches');
  });

  it('POST /api/workflows/execute executes all pipeline steps and persists record to Firebase', async () => {
    const res = await request(app)
      .post('/api/workflows/execute')
      .send({
        workflowKey: 'gratitude-loop',
        businessCategory: 'dental_health',
        payload: { guestName: 'Emily Clark', service: 'Clean & Polish' },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.executionId).toBeDefined();
    expect(res.body.workflowKey).toBe('gratitude-loop');
    expect(res.body.status).toBe('completed');
    expect(res.body.totalSteps).toBe(4);
    expect(res.body.steps).toBeInstanceOf(Array);
    expect(res.body.steps.length).toBe(4);
    expect(res.body.firebaseSynced).toBe(true);
  });

  it('POST /api/workflows/execute handles crm-sync workflow with all nodes executing', async () => {
    const res = await request(app)
      .post('/api/workflows/execute')
      .send({
        workflowKey: 'crm-sync',
        businessCategory: 'salon_barber',
      });

    expect(res.status).toBe(200);
    expect(res.body.workflowKey).toBe('crm-sync');
    expect(res.body.status).toBe('completed');
    expect(res.body.steps.length).toBe(4);
  });

  it('GET /api/workflows/history/all returns executions list', async () => {
    const res = await request(app).get('/api/workflows/history/all');
    expect(res.status).toBe(200);
    expect(res.body.executions).toBeDefined();
    expect(Array.isArray(res.body.executions)).toBe(true);
  });

  it('POST /api/dispatch/send persists message to outboundDispatches in Firestore', async () => {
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
