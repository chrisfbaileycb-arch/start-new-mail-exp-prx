/**
 * index.ts — EchoLink service entry point.
 *
 * Runs with zero required environment variables, providing direct in-process
 * internal dispatch and local in-memory fallbacks for preview and production.
 */

import { createApp } from './server.js';
import { InternalDispatcher, verifyGoogleIdToken } from '@expo-proxy/shared';

// ── Configuration with safe defaults (zero required env vars) ──────────────
const PORT = Number(process.env.PORT) || 3000;
const GOOGLE_CLIENT_IDS = (process.env.GOOGLE_CLIENT_IDS ?? '').split(',').filter(Boolean);

const MARKETING_ORIGINS = (process.env.MARKETING_ORIGINS ?? '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// ── Direct Internal Dispatcher (Zero external network dependencies) ─────────
const dispatcher = new InternalDispatcher({
  onDispatch: ({ workflowPath, at, message }) => {
    console.log(`[workflow-dispatcher] workflow=${workflowPath} at=${at} ${message ?? 'dispatched'}`);
  },
  onTriggerFailure: ({ workflowPath, at, message, critical }) => {
    console.warn(`[workflow-dispatcher] failed: workflow=${workflowPath} at=${at} critical=${critical} ${message}`);
  },
});

const APP_SIGNING_SECRET = process.env.APP_SECRET || process.env.OWNER_PASSWORD || '';

const isProductionLike =
  process.env.NODE_ENV === 'production' || Boolean(process.env.RAILWAY_ENVIRONMENT);
const ownerPassword = process.env.OWNER_PASSWORD || (isProductionLike ? '' : undefined);

const app = createApp({
  ownerPassword,
  verifyGoogleToken: (token) =>
    verifyGoogleIdToken(token, { allowedAudiences: GOOGLE_CLIENT_IDS }),
  n8n: dispatcher,
  signingSecret: APP_SIGNING_SECRET,
  orgSecret: APP_SIGNING_SECRET,
  googleClientIds: GOOGLE_CLIENT_IDS,
  allowedOrigins: new Set(MARKETING_ORIGINS),
  dataDir: process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || undefined,
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Expo Mail Proxy] Service running at http://0.0.0.0:${PORT}`);
});

