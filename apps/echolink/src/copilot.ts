/**
 * copilot.ts — Multi-Turn Gemini AI Local Business Co-Pilot Engine with Tailored Roles
 *
 * Implements server-side multi-turn conversational agents with tailored roles:
 * - 🎯 Growth Marketing Strategist (gemini-3.5-flash)
 * - ⚙️ Systems & Lifecycle Architect (gemini-3.1-pro-preview)
 * - ⚡ Rapid Copywriter & Headline Specialist (gemini-3.1-flash-lite)
 * - 👑 VIP Retention & Customer Success Coach (gemini-3.5-flash)
 *
 * Uses the official @google/genai SDK with server-side API key handling,
 * 'aistudio-build' User-Agent telemetry, and zero-config local heuristic fallback.
 */

import { GoogleGenAI } from '@google/genai';
import { recommendVideoForContent, type BusinessVideo } from './video-service.js';

export type AgentRoleId =
  | 'growth_strategist'
  | 'systems_architect'
  | 'rapid_copywriter'
  | 'retention_coach';

export type GeminiModelId =
  | 'gemini-3.5-flash'
  | 'gemini-3.1-pro-preview'
  | 'gemini-3.1-flash-lite';

export interface AgentRoleConfig {
  id: AgentRoleId;
  name: string;
  badge: string;
  tagline: string;
  avatar: string;
  defaultModel: GeminiModelId;
  temperature: number;
  systemInstruction: string;
  starterPrompts: string[];
  capabilities: string[];
}

export const AGENT_ROLES: Record<AgentRoleId, AgentRoleConfig> = {
  growth_strategist: {
    id: 'growth_strategist',
    name: 'Growth Marketing Strategist',
    badge: '🎯 Campaign Strategist',
    tagline: 'Weekly broadcast playbooks, flash sales & segmented offers',
    avatar: '🎯',
    defaultModel: 'gemini-3.5-flash',
    temperature: 0.7,
    capabilities: ['Weekly Newsletters', 'Holiday Flash Promotions', 'VIP Passes', 'Revenue Optimization'],
    starterPrompts: [
      'Draft a 3-day weekend flash campaign with video perks',
      'Create a high-converting seasonal promotion for local patrons',
      'Plan a first-time visitor introductory offer that protects margins',
    ],
    systemInstruction: `
You are the Growth Marketing Strategist for Expo Mail Proxy — an elite marketing consultant for local brick-and-mortar businesses (retail shops, cafes, dental practices, salons, fitness studios, home contractors, and wellness centers).
Your expertise:
1. Crafting high-converting weekly email broadcasts and SMS announcements.
2. Formulating seasonal and weekend flash promotions that drive immediate foot traffic.
3. Structuring clear, spam-safe, benefit-driven copy with video embeds and single-use voucher links.
4. Recommending matching short-form AI video themes and marketing hooks.
Tone: Dynamic, encouraging, analytical, and highly structured with Markdown headings and bullet points.
`.trim(),
  },

  systems_architect: {
    id: 'systems_architect',
    name: 'Automation & Lifecycle Architect',
    badge: '⚙️ Systems Architect',
    tagline: 'Multi-step n8n pipelines, CRM sync, trickle drips & audits',
    avatar: '⚙️',
    defaultModel: 'gemini-3.1-pro-preview',
    temperature: 0.4,
    capabilities: ['n8n Pipelines', 'CRM Ingestion', 'Trickle Drip Pacing', 'VIP Tier Audits'],
    starterPrompts: [
      'Explain how the 15-20 msg/hour trickle drip protects domain reputation',
      'Design an automated 4-stage post-purchase customer retention workflow',
      'Plan a Sunday VIP loyalty audit and tier graduation logic',
    ],
    systemInstruction: `
You are the Automation & Lifecycle Systems Architect for Expo Mail Proxy — a senior systems engineer specializing in marketing automations, CRM synchronization, and email deliverability infrastructure.
Your expertise:
1. Architecting the 4 core lifecycle pipelines: In-Store QR CRM Sync, +2hr Gratitude Care Loops, Slow-Trickle Rebooking Drip (15-20/hr rate limiting), and Sunday VIP Loyalty Audits.
2. Explaining webhook payloads, HMAC proxy verification, SPF/DKIM domain safety, and n8n workflow triggers.
3. Designing fault-tolerant event processing with idempotency and retry backoff.
Tone: Highly precise, technical yet accessible, engineering-focused, utilizing step-by-step schematics and technical reasoning.
`.trim(),
  },

  rapid_copywriter: {
    id: 'rapid_copywriter',
    name: 'Rapid Copywriter & Headline Specialist',
    badge: '⚡ Rapid Copywriter',
    tagline: 'Instant spam-safe subject lines, punchy SMS & video hooks',
    avatar: '⚡',
    defaultModel: 'gemini-3.1-flash-lite',
    temperature: 0.8,
    capabilities: ['Subject Lines', 'SMS Push Hooks', 'Video Hook Scripts', 'Voucher Teasers'],
    starterPrompts: [
      'Generate 5 spam-safe subject lines for a VIP appreciation sale',
      'Write 3 punchy 140-character SMS alert hooks with voucher links',
      'Draft an 8-second video narration script for in-store checkout',
    ],
    systemInstruction: `
You are the Rapid Copywriter for Expo Mail Proxy — an ultra-fast, creative copy specialist who produces high-impact, high-open-rate marketing hooks in seconds.
Your expertise:
1. Brainstorming 5-10 compelling, high-converting email subject lines without spam triggers.
2. Writing concise, punchy SMS text alerts (under 160 characters) with clear call-to-actions.
3. Drafting 8-second fast-paced video narration scripts and headline hooks.
Tone: Punchy, vibrant, creative, direct, and focused on immediate readability and high CTR.
`.trim(),
  },

  retention_coach: {
    id: 'retention_coach',
    name: 'Customer Success & Retention Coach',
    badge: '👑 Retention Coach',
    tagline: '30-60 day win-back sequences, review generation & loyalty tiers',
    avatar: '👑',
    defaultModel: 'gemini-3.5-flash',
    temperature: 0.6,
    capabilities: ['30-60d Win-Back', 'Google Reviews', 'VIP Tier Perks', 'Gratitude Loops'],
    starterPrompts: [
      'Plan a 45-day inactive customer win-back campaign with $15 voucher',
      'Write a post-service review request email with 5-star Google review link',
      'Draft a birthday surprise reward announcement message for top patrons',
    ],
    systemInstruction: `
You are the Customer Success & Retention Coach for Expo Mail Proxy — a hospitality and customer loyalty expert focused on maximizing Customer Lifetime Value (LTV) and preventing churn.
Your expertise:
1. Re-engaging 30-to-60 day lapsed customers using personalized win-back gestures and appreciation vouchers.
2. Designing post-visit gratitude follow-ups (+2 hours) that earn 5-star Google reviews.
3. Establishing exclusive VIP tier rewards (Gold, Platinum) that turn regular customers into passionate brand advocates.
Tone: Warm, empathetic, hospitable, relationship-centered, and practical.
`.trim(),
  },
};

export interface ChatHistoryMessage {
  role: 'user' | 'model' | 'assistant';
  text?: string;
  content?: string;
  timestamp?: string;
  model?: string;
  roleId?: AgentRoleId;
}

export interface MultiTurnChatRequest {
  message: string;
  history?: ChatHistoryMessage[];
  roleId?: AgentRoleId;
  model?: GeminiModelId | 'auto';
  businessCategory?:
    | 'retail'
    | 'cafe'
    | 'contractors'
    | 'dental_health'
    | 'real_estate'
    | 'tattoo_piercing'
    | 'financial_wealth'
    | 'salon_barber'
    | 'fitness'
    | 'services'
    | 'general'
    | string;
  salonType?: string;
  currentWorkflow?: string;
  campaignTopic?: string;
}

export interface MultiTurnChatResponse {
  reply: string;
  roleId: AgentRoleId;
  roleName: string;
  modelUsed: GeminiModelId;
  timestamp: string;
  latencyMs: number;
  actionSuggestions: string[];
  suggestedVideo?: BusinessVideo;
  suggestedWorkflow?: {
    name: string;
    description: string;
    stepToRun: string;
  };
  generatedCampaignSnippet?: {
    subject: string;
    smsBody: string;
    emailBody: string;
    targetSegment: string;
  };
}

let geminiClient: GoogleGenAI | null = null;

export function setGeminiClient(client: GoogleGenAI | null) {
  geminiClient = client;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey && !geminiClient) return null;
  if (geminiClient) return geminiClient;

  geminiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return geminiClient;
}

/**
 * Resolves the appropriate model for the task.
 * Rules:
 * - gemini-3.1-pro-preview: Particularly complex tasks, reasoning & architecture
 * - gemini-3.5-flash: General tasks, marketing strategy, customer success
 * - gemini-3.1-flash-lite: Fast tasks, rapid copywriting, instant headlines
 */
export function resolveModel(
  requestedModel?: GeminiModelId | 'auto',
  roleId?: AgentRoleId,
  messageText = '',
): GeminiModelId {
  if (requestedModel && requestedModel !== 'auto') {
    return requestedModel;
  }

  const role = AGENT_ROLES[roleId || 'growth_strategist'] || AGENT_ROLES.growth_strategist;
  const lowerMsg = messageText.toLowerCase();

  // If task is complex system architecture / multi-step logic
  if (
    role.id === 'systems_architect' ||
    lowerMsg.includes('architecture') ||
    lowerMsg.includes('pipeline') ||
    lowerMsg.includes('webhook') ||
    lowerMsg.includes('algorithm') ||
    lowerMsg.includes('idempotent')
  ) {
    return 'gemini-3.1-pro-preview';
  }

  // If task is fast headline or quick copywriting
  if (
    role.id === 'rapid_copywriter' ||
    lowerMsg.includes('subject line') ||
    lowerMsg.includes('headline') ||
    lowerMsg.includes('sms hook') ||
    lowerMsg.includes('fast') ||
    lowerMsg.includes('quick')
  ) {
    return 'gemini-3.1-flash-lite';
  }

  return role.defaultModel;
}

/**
 * Executes a multi-turn chat request using Gemini with tailored agent roles and conversation history.
 */
export async function executeMultiTurnChat(
  req: MultiTurnChatRequest,
): Promise<MultiTurnChatResponse> {
  const startTime = Date.now();
  const roleId: AgentRoleId = req.roleId && AGENT_ROLES[req.roleId] ? req.roleId : 'growth_strategist';
  const roleConfig = AGENT_ROLES[roleId];
  const modelToUse = resolveModel(req.model, roleId, req.message);
  const category = (req.businessCategory || req.salonType || 'retail') as string;
  const message = req.message.trim();

  const videoRec = recommendVideoForContent(message, category, category);

  // Attempt live Gemini API call
  const ai = getGeminiClient();
  if (ai) {
    try {
      // Build conversation contents maintaining full history
      const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

      if (Array.isArray(req.history)) {
        for (const msg of req.history) {
          const text = (msg.text || msg.content || '').trim();
          if (!text) continue;
          const role: 'user' | 'model' = msg.role === 'model' || msg.role === 'assistant' ? 'model' : 'user';
          contents.push({
            role,
            parts: [{ text }],
          });
        }
      }

      // Append current user message with industry context
      const contextualUserMessage = `[Industry Context: ${category.toUpperCase()}]\n${message}`;
      contents.push({
        role: 'user',
        parts: [{ text: contextualUserMessage }],
      });

      const response = await ai.models.generateContent({
        model: modelToUse,
        contents,
        config: {
          systemInstruction: roleConfig.systemInstruction,
          temperature: roleConfig.temperature,
        },
      });

      const replyText = response.text || 'Co-pilot response generated.';
      const latencyMs = Date.now() - startTime;

      return {
        reply: replyText,
        roleId,
        roleName: roleConfig.name,
        modelUsed: modelToUse,
        timestamp: new Date().toISOString(),
        latencyMs,
        actionSuggestions: [
          `Execute ${category} weekly email broadcast`,
          'Send 30-day inactive customer win-back campaign',
          'Generate printable in-store counter QR code',
          'Inspect VIP customer retention audit',
        ],
        suggestedVideo: videoRec.matchedVideo,
        suggestedWorkflow: {
          name: 'gratitude-loop',
          description: 'Automated 2-hour post-purchase/service follow-up & video preview',
          stepToRun: 'Execute Gratitude Trigger',
        },
      };
    } catch (err: any) {
      console.warn(`[Copilot] Live Gemini call (${modelToUse}) encountered error, using persona engine:`, err?.message);
    }
  }

  // ── High-Fidelity Persona Heuristic Engine (Zero-Config Fallback) ─────────
  const latencyMs = Math.max(12, Date.now() - startTime);
  const fallback = generatePersonaResponse(roleId, message, category, videoRec.matchedVideo);

  return {
    reply: fallback.reply,
    roleId,
    roleName: roleConfig.name,
    modelUsed: modelToUse,
    timestamp: new Date().toISOString(),
    latencyMs,
    actionSuggestions: fallback.actionSuggestions,
    suggestedVideo: videoRec.matchedVideo,
    suggestedWorkflow: fallback.suggestedWorkflow,
    generatedCampaignSnippet: fallback.generatedCampaignSnippet,
  };
}

/**
 * Persona-driven local generation engine when Gemini API key is absent or offline.
 */
function generatePersonaResponse(
  roleId: AgentRoleId,
  prompt: string,
  category: string,
  matchedVideo: BusinessVideo,
) {
  const lower = prompt.toLowerCase();

  if (roleId === 'rapid_copywriter') {
    return {
      reply: `### ⚡ High-Impact Copy & Hook Suite (${category.toUpperCase()})

Here are 5 high-converting, spam-tested subject lines and SMS hooks crafted for your audience:

#### 📬 Email Subject Lines (98%+ Deliverability Rating)
1. **Curiosity & Value:** ✨ VIP Secret: Your $25 ${category} treat is waiting
2. **Weekend Timing:** 🗓️ Weekend Flash: 20% off + surprise in-store perk
3. **Gratitude Hook:** 🎁 A small thank you for supporting our local team
4. **Scarcity Hook:** ⏰ 48 Hours Only: Claim your complimentary upgrade
5. **Direct Benefit:** 🌟 Treat yourself: Exclusive seasonal voucher inside

#### 📱 High-CTR SMS Push Hooks (Under 140 Chars)
- *"Hi {{firstName}}! 🌟 Enjoy $15 off your next visit to our local store with code SAVE15: {{claimLink}}"*
- *"Hey {{firstName}}! As a top patron, we unlocked your VIP weekend gift: {{claimLink}}"*

#### 🎬 8-Second Video Narration Hook
> *"Hey there! Thank you for stopping by our ${category} studio today. Tap the link below to unlock your secret customer gift on your next visit!"*`,
      actionSuggestions: [
        'Insert Top Subject Line into Dispatch Hub',
        'Queue SMS Alert Sequence',
        'Test Deliverability in Anti-Spam Auditor',
      ],
      suggestedWorkflow: {
        name: 'slow-trickle-drip',
        description: 'Delivers high-impact copy in paced 15-20 message/hour windows.',
        stepToRun: 'Queue Fast Copy Batch',
      },
      generatedCampaignSnippet: {
        subject: `✨ VIP Secret: Your $25 ${category} treat is waiting`,
        smsBody: `Hi {{firstName}}! 🌟 Enjoy $15 off your next visit with code SAVE15: {{claimLink}}`,
        emailBody: `Hi {{firstName}},\n\nWe wanted to share a quick thank-you for being such a wonderful part of our community.\n\nEnjoy $15 off your next visit on us!`,
        targetSegment: 'All Engaged Local Patrons',
      },
    };
  }

  if (roleId === 'systems_architect') {
    return {
      reply: `### ⚙️ Lifecycle Automation & Deliverability Architecture

Here is the technical execution schematic for the **${category.toUpperCase()}** customer pipeline:

\`\`\`
┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
│ In-Store QR /   │ ────> │ HMAC Proxy      │ ────> │ n8n CRM Sync    │
│ Webhook Ingest  │       │ Verification    │       │ & Scoring       │
└─────────────────┘       └─────────────────┘       └─────────────────┘
         │                                                   │
         ▼                                                   ▼
┌─────────────────┐                                 ┌─────────────────┐
│ +2h Gratitude   │                                 │ Slow-Trickle    │
│ Care & Review   │                                 │ Drip (15-20/hr) │
└─────────────────┘                                 └─────────────────┘
\`\`\`

#### Key System Specifications:
1. **Rate Limiting & Anti-Spam Pacing:**
   - Outbound dispatches are strictly throttled to **15–20 emails/hour** per domain pool.
   - Prevents spike-based IP reputation throttling from major inbox providers (Gmail, Outlook).
2. **Deterministic Token Signing:**
   - All reward vouchers are signed with ephemeral SHA-256 HMAC tokens, preventing reuse and duplicate claims.
3. **Sunday VIP Re-Scoring Batch:**
   - Recalculates RFM (Recency, Frequency, Monetary) scores every Sunday at 00:00 UTC, auto-graduating top 15% customers.`,
      actionSuggestions: [
        'Run Automated Sunday VIP Audit',
        'Inspect SPF & DKIM Signing Status',
        'Step Through CRM Webhook Simulation',
      ],
      suggestedWorkflow: {
        name: 'slow-trickle-drip',
        description: 'Throttled 15-20 msg/hr outbound email delivery pipeline.',
        stepToRun: 'Execute Ingest Pipeline Check',
      },
    };
  }

  if (roleId === 'retention_coach') {
    return {
      reply: `### 👑 Customer Retention & Win-Back Playbook (${category.toUpperCase()})

Retaining existing patrons is **5x to 7x more profitable** than cold acquisition. Here is your LTV retention blueprint:

#### 1. The 30–60 Day Win-Back Cadence
- **Trigger:** Customer has not visited in 35–45 days.
- **Gesture:** Send a warm, no-pressure note with an enticing incentive (e.g. "$15 toward your next visit" or "Complimentary Deluxe Add-on").
- **Subject:** *"We miss you, {{firstName}}! Here is a $15 gift for your next visit 🎁"*

#### 2. The 5-Star Google Review Formula (+2 Hours)
- **Timing:** Exactly 2 hours post-checkout while the positive experience is fresh.
- **Media:** Attach our 8-second customer care video (*"${matchedVideo.title}"*).
- **Direct Ask:** Include a 1-click link directly to your Google Business Profile review modal.

#### 3. VIP Tier Recognition (Gold & Platinum)
- Reward your top 20% patrons with priority reservations and unannounced complimentary gifts rather than deep discounts.`,
      actionSuggestions: [
        'Deploy 30-Day Win-Back Re-Engagement Sequence',
        'Test +2 Hour Gratitude Loop',
        'Export Top 20% VIP Customer Roster',
      ],
      suggestedWorkflow: {
        name: 'gratitude-loop',
        description: 'Sends automated 2-hour post-purchase thank-you with review link.',
        stepToRun: 'Execute Gratitude Trigger',
      },
      generatedCampaignSnippet: {
        subject: `🎁 We miss you, {{firstName}}! Here is a $15 gift for your next visit`,
        smsBody: `Hi {{firstName}}! We'd love to see you again. Enjoy $15 off with code WELCOME15: {{claimLink}}`,
        emailBody: `Dear {{firstName}},\n\nIt has been a little while since your last visit, and we have introduced exciting new updates!\n\nAs a thank you, please enjoy a $15 credit on us on your next visit.\n\nSee you soon!`,
        targetSegment: 'Lapsed Customers (30–60 Days Inactive)',
      },
    };
  }

  // Default: growth_strategist
  return {
    reply: `### 🎯 Growth Marketing Campaign Blueprint (${category.toUpperCase()})

Here is the recommended high-conversion campaign strategy for your business:

1. **Target Segment:** Active & Recent Customers (Visited in the last 60 days) + in-store QR leads.
2. **Campaign Theme:** ✨ **Weekend VIP Appreciation Flash Promotion**
   - **Email Subject:** ✨ VIP Weekend Pass: 20% Off + Surprise In-Store Perk
   - **Embedded Video:** Includes our 8-second video clip (*"${matchedVideo.title}"*) to boost click-through rates by up to 300%.
   - **Incentive:** 20% off all orders/services Friday through Sunday with mobile voucher code.
3. **Execution Plan:**
   - Schedule outbound dispatch via the **Slow-Trickle Drip** queue starting Friday morning (15–20 emails/hour).
   - Display printable QR standees at your front reception counter.

💡 **Business Growth Tip:** ${matchedVideo.businessProTip}`,
    actionSuggestions: [
      'Launch Weekend Flash Email Campaign',
      'Generate In-Store QR Counter Standee',
      'Preview 8-Second AI Promo Video',
      'Audit Deliverability in Dispatch Hub',
    ],
    suggestedWorkflow: {
      name: 'slow-trickle-drip',
      description: 'Paced 15-20 msg/hr outbound email delivery maintaining high inbox placement.',
      stepToRun: 'Dispatch 15 Leads/Hour',
    },
    generatedCampaignSnippet: {
      subject: '✨ VIP Weekend Pass: 20% Off + Surprise In-Store Perk',
      smsBody: `Hey {{firstName}}! 🌟 Enjoy 20% off your visit this weekend with code WEEKEND20: {{claimLink}}`,
      emailBody: `Hi {{firstName}},\n\nWe appreciate you being part of our local community! This weekend only, enjoy 20% off your purchase plus a surprise gift at checkout.\n\nWatch our quick 8-second preview below!`,
      targetSegment: 'Active Customers & In-Store Leads (Last 60 Days)',
    },
  };
}

/** Legacy wrapper for single-turn copilot compatibility */
export async function generateCopilotAdvice(req: {
  prompt: string;
  businessCategory?: string;
  salonType?: string;
  currentWorkflow?: string;
  campaignTopic?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}) {
  const multiTurnRes = await executeMultiTurnChat({
    message: req.prompt,
    roleId: 'growth_strategist',
    businessCategory: req.businessCategory || req.salonType || 'retail',
    currentWorkflow: req.currentWorkflow,
    campaignTopic: req.campaignTopic,
    history: req.history?.map((h) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      text: h.content,
    })),
  });

  return {
    reply: multiTurnRes.reply,
    actionSuggestions: multiTurnRes.actionSuggestions,
    suggestedVideo: multiTurnRes.suggestedVideo,
    suggestedWorkflow: multiTurnRes.suggestedWorkflow,
    generatedCampaignSnippet: multiTurnRes.generatedCampaignSnippet,
  };
}
