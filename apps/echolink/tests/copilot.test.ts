import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/server.js';
import {
  executeMultiTurnChat,
  resolveModel,
  AGENT_ROLES,
  setGeminiClient,
  type AgentRoleId,
} from '../src/copilot.js';

function makeTestApp() {
  return createApp({
    verifyGoogleToken: async () => ({ sub: 'test', email: 'test@example.com', emailVerified: true }),
    n8n: {
      sign: () => '',
      trigger: async () => ({}),
    } as any,
    rng: () => 0.5,
    signingSecret: 'test-secret',
    orgSecret: 'test-secret',
  });
}

describe('Gemini AI Multi-Turn Chatbot & Tailored Roles Engine', () => {
  const originalApiKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
    setGeminiClient(null);
  });

  afterEach(() => {
    if (originalApiKey) {
      process.env.GEMINI_API_KEY = originalApiKey;
    }
    setGeminiClient(null);
  });

  describe('Role Definitions & Defaults', () => {
    it('defines 4 tailored agent roles with specific system instructions', () => {
      const roleKeys = Object.keys(AGENT_ROLES) as AgentRoleId[];
      expect(roleKeys).toContain('growth_strategist');
      expect(roleKeys).toContain('systems_architect');
      expect(roleKeys).toContain('rapid_copywriter');
      expect(roleKeys).toContain('retention_coach');

      // Verify each role has specific system instruction and default model
      expect(AGENT_ROLES.growth_strategist.defaultModel).toBe('gemini-3.5-flash');
      expect(AGENT_ROLES.systems_architect.defaultModel).toBe('gemini-3.1-pro-preview');
      expect(AGENT_ROLES.rapid_copywriter.defaultModel).toBe('gemini-3.1-flash-lite');
      expect(AGENT_ROLES.retention_coach.defaultModel).toBe('gemini-3.5-flash');

      expect(AGENT_ROLES.systems_architect.systemInstruction).toContain('Automation & Lifecycle Systems Architect');
      expect(AGENT_ROLES.rapid_copywriter.systemInstruction).toContain('Rapid Copywriter');
      expect(AGENT_ROLES.retention_coach.systemInstruction).toContain('Customer Success & Retention Coach');
    });

    it('resolves model correctly based on complexity and role', () => {
      // Complex tasks resolve to gemini-3.1-pro-preview
      expect(resolveModel('auto', 'systems_architect', 'setup pipeline architecture')).toBe('gemini-3.1-pro-preview');
      expect(resolveModel('auto', 'growth_strategist', 'complex webhook pipeline logic')).toBe('gemini-3.1-pro-preview');

      // Fast tasks resolve to gemini-3.1-flash-lite
      expect(resolveModel('auto', 'rapid_copywriter', 'write subject lines')).toBe('gemini-3.1-flash-lite');
      expect(resolveModel('auto', 'growth_strategist', 'fast subject line ideas')).toBe('gemini-3.1-flash-lite');

      // General tasks resolve to role default
      expect(resolveModel('auto', 'growth_strategist', 'plan weekend promotional email')).toBe('gemini-3.5-flash');
      expect(resolveModel('auto', 'retention_coach', 'win-back lapsed clients')).toBe('gemini-3.5-flash');

      // Manual override respected
      expect(resolveModel('gemini-3.1-pro-preview', 'rapid_copywriter', 'simple copy')).toBe('gemini-3.1-pro-preview');
    });
  });

  describe('executeMultiTurnChat()', () => {
    it('executes multi-turn conversation maintaining history and returns persona-specific strategy', async () => {
      const response = await executeMultiTurnChat({
        message: 'Can you draft a weekend flash campaign?',
        history: [
          { role: 'user', text: 'Hello!' },
          { role: 'model', text: 'Hi! What would you like to build today?' },
        ],
        roleId: 'growth_strategist',
        businessCategory: 'dental_health',
      });

      expect(response).toBeDefined();
      expect(response.roleId).toBe('growth_strategist');
      expect(response.roleName).toBe('Growth Marketing Strategist');
      expect(response.modelUsed).toBe('gemini-3.5-flash');
      expect(response.reply).toContain('Growth Marketing');
      expect(response.actionSuggestions).toBeInstanceOf(Array);
      expect(response.actionSuggestions.length).toBeGreaterThan(0);
      expect(response.suggestedVideo).toBeDefined();
    });

    it('handles rapid copywriter role with gemini-3.1-flash-lite', async () => {
      const response = await executeMultiTurnChat({
        message: 'Give me 5 punchy subject lines',
        roleId: 'rapid_copywriter',
        businessCategory: 'retail',
      });

      expect(response.roleId).toBe('rapid_copywriter');
      expect(response.modelUsed).toBe('gemini-3.1-flash-lite');
      expect(response.reply).toContain('High-Impact Copy & Hook Suite');
    });

    it('handles systems architect role with gemini-3.1-pro-preview', async () => {
      const response = await executeMultiTurnChat({
        message: 'Explain how the slow-trickle drip operates',
        roleId: 'systems_architect',
        businessCategory: 'cafe',
      });

      expect(response.roleId).toBe('systems_architect');
      expect(response.modelUsed).toBe('gemini-3.1-pro-preview');
      expect(response.reply).toContain('Lifecycle Automation & Deliverability Architecture');
    });

    it('uses injected Gemini SDK client when available', async () => {
      const mockGenerateContent = vi.fn().mockResolvedValue({
        text: 'Custom Mocked Gemini Reply with Strategic Blueprint',
      });

      setGeminiClient({
        models: {
          generateContent: mockGenerateContent,
        },
      } as any);

      const response = await executeMultiTurnChat({
        message: 'Create loyalty rewards strategy',
        roleId: 'growth_strategist',
        businessCategory: 'salon_barber',
      });

      expect(mockGenerateContent).toHaveBeenCalled();
      expect(response.reply).toBe('Custom Mocked Gemini Reply with Strategic Blueprint');
      expect(response.roleId).toBe('growth_strategist');
    });
  });

  describe('HTTP Endpoints (/api/chat and /api/chat/roles)', () => {
    const app = makeTestApp();

    it('GET /api/chat/roles returns list of all roles and models', async () => {
      const res = await request(app).get('/api/chat/roles');
      expect(res.status).toBe(200);
      expect(res.body.roles).toBeInstanceOf(Array);
      expect(res.body.roles.length).toBe(4);
      expect(res.body.models).toBeInstanceOf(Array);
      expect(res.body.defaultRole).toBe('growth_strategist');
    });

    it('POST /api/chat executes multi-turn conversational turn', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({
          message: 'Draft a 3-day weekend promotion',
          history: [
            { role: 'user', text: 'Hello' },
            { role: 'model', text: 'Hi! How can I help?' },
          ],
          roleId: 'growth_strategist',
          model: 'gemini-3.5-flash',
          businessCategory: 'salon_barber',
        });

      expect(res.status).toBe(200);
      expect(res.body.reply).toBeDefined();
      expect(res.body.roleId).toBe('growth_strategist');
      expect(res.body.modelUsed).toBe('gemini-3.5-flash');
    });

    it('POST /api/chat returns 400 when message is empty', async () => {
      const res = await request(app)
        .post('/api/chat')
        .send({ message: '' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('required');
    });

    it('POST /api/copilot backward-compatible endpoint works smoothly', async () => {
      const res = await request(app)
        .post('/api/copilot')
        .send({
          prompt: 'Draft email campaign',
          businessCategory: 'contractors',
        });

      expect(res.status).toBe(200);
      expect(res.body.reply).toBeDefined();
    });
  });
});
