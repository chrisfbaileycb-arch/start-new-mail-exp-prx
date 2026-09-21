/**
 * firebase.ts — Centralized Firebase Client SDK Initialization & Firestore Persistence Service.
 *
 * Connects directly to the provisioned Firestore database:
 * gen-lang-client-0581891121 / ai-studio-startnewmailexpp-bea0817c-9ffd-40d2-907d-094b049efeb6
 *
 * Supports durable persistence for:
 * 1. Leads (in-store QR check-ins, game opt-ins)
 * 2. Transactions (POS sales & RFMD calculations)
 * 3. Workflow Executions (live step-by-step pipeline runs)
 * 4. Outbound Dispatches (anti-spam paced emails & SMS)
 * 5. Audit Logs (system telemetry & verification)
 */

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  collection,
  getDocs,
  query,
  orderBy,
  limit,
  type Firestore,
} from 'firebase/firestore';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

export interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  oAuthClientId?: string;
}

let appInstance: FirebaseApp | null = null;
let firestoreInstance: Firestore | null = null;
let isConnected = false;

/**
 * Load configuration from firebase-applet-config.json
 */
export function loadFirebaseConfig(): FirebaseAppletConfig {
  // Look in root or parent directories
  const candidatePaths = [
    resolve(process.cwd(), 'firebase-applet-config.json'),
    resolve(process.cwd(), '../../firebase-applet-config.json'),
    resolve('/firebase-applet-config.json'),
  ];

  for (const p of candidatePaths) {
    if (existsSync(p)) {
      try {
        const raw = readFileSync(p, 'utf-8');
        return JSON.parse(raw);
      } catch {
        // continue
      }
    }
  }

  // Fallback if file read fails
  return {
    projectId: 'gen-lang-client-0581891121',
    appId: '1:1038357373625:web:01e9cdf6324c88d32db168',
    apiKey: 'AIzaSyBIgKtOQUnzChqgI3unYq7lmepU4mwDKkk',
    authDomain: 'gen-lang-client-0581891121.firebaseapp.com',
    firestoreDatabaseId: 'ai-studio-startnewmailexpp-bea0817c-9ffd-40d2-907d-094b049efeb6',
  };
}

/**
 * Lazy initialize Firebase App and Firestore database
 */
export function getFirebaseFirestore(): Firestore {
  if (firestoreInstance) return firestoreInstance;

  const config = loadFirebaseConfig();
  if (getApps().length === 0) {
    appInstance = initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      appId: config.appId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
    });
  } else {
    appInstance = getApp();
  }

  // Target the custom databaseId if configured
  if (config.firestoreDatabaseId) {
    firestoreInstance = getFirestore(appInstance, config.firestoreDatabaseId);
  } else {
    firestoreInstance = getFirestore(appInstance);
  }

  return firestoreInstance;
}

/**
 * Validate Firestore connection as required by Firebase skill
 */
export async function testFirestoreConnection(): Promise<{ ok: boolean; message: string }> {
  try {
    const db = getFirebaseFirestore();
    const testRef = doc(db, 'test', 'connection');
    await setDoc(testRef, {
      lastPing: new Date().toISOString(),
      service: 'expo-mail-proxy-backend',
      status: 'online',
    }, { merge: true });

    // Validate using getDocFromServer
    await getDocFromServer(testRef);
    isConnected = true;
    return { ok: true, message: 'Firestore connected successfully to ' + loadFirebaseConfig().projectId };
  } catch (error: any) {
    isConnected = false;
    const msg = error instanceof Error ? error.message : String(error);
    return { ok: false, message: 'Firestore connection warning: ' + msg };
  }
}

// Helper to filter out undefined values before saving to Firestore
function sanitizeDocData<T extends Record<string, any>>(obj: T): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean;
}

// ── Lead Operations ──────────────────────────────────────────────────────────

export async function saveLeadToFirestore(lead: {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  source: string;
  couponCode?: string;
  businessCategory?: string;
  gameType?: string;
  createdAt?: string;
  orgId?: string;
}): Promise<void> {
  try {
    const db = getFirebaseFirestore();
    const docRef = doc(db, 'leads', lead.id);
    const sanitized = sanitizeDocData({
      ...lead,
      createdAt: lead.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await setDoc(docRef, sanitized, { merge: true });
  } catch (err) {
    console.warn('[Firebase] Could not save lead to Firestore:', err);
  }
}

export async function getLeadsFromFirestore(max = 50): Promise<any[]> {
  try {
    const db = getFirebaseFirestore();
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(max));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('[Firebase] Could not fetch leads from Firestore:', err);
    return [];
  }
}

// ── Workflow Execution Operations ───────────────────────────────────────────

export interface StoredWorkflowExecution {
  id: string;
  workflowKey: string;
  workflowTitle: string;
  status: 'running' | 'completed' | 'failed';
  currentStepIndex: number;
  totalSteps: number;
  businessCategory: string;
  triggerPayload: Record<string, any>;
  stepResults: any[];
  executedAt: string;
  completedAt?: string;
}

export async function saveWorkflowExecutionToFirestore(exec: StoredWorkflowExecution): Promise<void> {
  try {
    const db = getFirebaseFirestore();
    const docRef = doc(db, 'workflowExecutions', exec.id);
    await setDoc(docRef, sanitizeDocData(exec), { merge: true });
  } catch (err) {
    console.warn('[Firebase] Could not save workflow execution:', err);
  }
}

export async function getWorkflowExecutionsFromFirestore(max = 20): Promise<StoredWorkflowExecution[]> {
  try {
    const db = getFirebaseFirestore();
    const q = query(collection(db, 'workflowExecutions'), orderBy('executedAt', 'desc'), limit(max));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as StoredWorkflowExecution));
  } catch (err) {
    console.warn('[Firebase] Could not fetch workflow executions:', err);
    return [];
  }
}

// ── Outbound Dispatch Operations ─────────────────────────────────────────────

export interface StoredOutboundDispatch {
  id: string;
  recipient: string;
  subject: string;
  bodySnippet: string;
  videoId?: string;
  businessCategory: string;
  pacingRate: string;
  spamScore: number;
  status: 'delivered' | 'queued' | 'simulated';
  dispatchedAt: string;
}

export async function saveOutboundDispatchToFirestore(dispatch: StoredOutboundDispatch): Promise<void> {
  try {
    const db = getFirebaseFirestore();
    const docRef = doc(db, 'outboundDispatches', dispatch.id);
    await setDoc(docRef, sanitizeDocData(dispatch), { merge: true });
  } catch (err) {
    console.warn('[Firebase] Could not save outbound dispatch:', err);
  }
}

export async function getOutboundDispatchesFromFirestore(max = 20): Promise<StoredOutboundDispatch[]> {
  try {
    const db = getFirebaseFirestore();
    const q = query(collection(db, 'outboundDispatches'), orderBy('dispatchedAt', 'desc'), limit(max));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as StoredOutboundDispatch));
  } catch (err) {
    console.warn('[Firebase] Could not fetch outbound dispatches:', err);
    return [];
  }
}

// ── Audit Operations ─────────────────────────────────────────────────────────

export async function saveAuditLogToFirestore(audit: {
  id: string;
  eventType: string;
  entityId?: string;
  details: Record<string, any>;
  clientIp?: string;
  timestamp: string;
}): Promise<void> {
  try {
    const db = getFirebaseFirestore();
    const docRef = doc(db, 'auditLogs', audit.id);
    await setDoc(docRef, audit, { merge: true });
  } catch (err) {
    console.warn('[Firebase] Could not save audit log:', err);
  }
}

export function isFirestoreOnline(): boolean {
  return isConnected;
}
