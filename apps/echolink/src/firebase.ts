// Compatibility names retained while persistence moves to the private Railway volume.
// This module never initializes Firebase or loads provider credentials.
import fs from 'node:fs';
import path from 'node:path';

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

export interface StoredOutboundDispatch {
  id: string;
  recipient: string;
  subject: string;
  bodySnippet: string;
  videoId?: string;
  businessCategory: string;
  pacingRate: string;
  provider?: string;
  spamScore: number;
  status: 'delivered' | 'queued' | 'simulated';
  dispatchedAt: string;
}

type StoredRow = { id: string; [key: string]: any };
type Records = Record<string, Record<string, StoredRow>>;
function recordsPath() {
  return path.join(process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || process.cwd(), '.workspace-records.json');
}
function readRecords(): Records {
  const file = recordsPath();
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, 'utf8')) as Records;
}
function saveRecord(collection: string, record: StoredRow) {
  const records = readRecords();
  records[collection] ||= {};
  records[collection]![record.id] = JSON.parse(JSON.stringify(record));
  const file = recordsPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(records), { mode: 0o600 });
  fs.renameSync(`${file}.tmp`, file);
}
function rows<T>(collection: string, max: number, dateField: string): T[] {
  return Object.values(readRecords()[collection] || {})
    .sort((a, b) => String(b[dateField] || '').localeCompare(String(a[dateField] || '')))
    .slice(0, max) as T[];
}
export function loadFirebaseConfig(): FirebaseAppletConfig {
  return { projectId: 'railway-local-workspace', appId: '', apiKey: '', authDomain: '' };
}
export function getWorkspaceStorageStatus(): { ok: boolean; message: string } {
  try {
    fs.mkdirSync(path.dirname(recordsPath()), { recursive: true });
    fs.accessSync(path.dirname(recordsPath()), fs.constants.R_OK | fs.constants.W_OK);
    readRecords();
    return { ok: true, message: 'Local workspace storage is readable and writable. Firebase is not connected.' };
  } catch {
    return { ok: false, message: 'Workspace storage is unavailable.' };
  }
}
export async function testFirestoreConnection() {
  return { ok: false, message: 'Firebase is not used in this Railway workspace.' };
}
export function isFirestoreOnline() { return false; }
export async function saveLeadToFirestore(lead: StoredRow): Promise<void> {
  saveRecord('leads', { ...lead, createdAt: lead.createdAt || new Date().toISOString() });
}
export async function getLeadsFromFirestore(max = 50): Promise<any[]> { return rows('leads', max, 'createdAt'); }
export async function saveWorkflowExecutionToFirestore(record: StoredWorkflowExecution): Promise<void> { saveRecord('workflowExecutions', record); }
export async function getWorkflowExecutionsFromFirestore(max = 20): Promise<StoredWorkflowExecution[]> { return rows('workflowExecutions', max, 'executedAt'); }
export async function saveOutboundDispatchToFirestore(record: StoredOutboundDispatch): Promise<void> { saveRecord('outboundDispatches', record); }
export async function getOutboundDispatchesFromFirestore(max = 20): Promise<StoredOutboundDispatch[]> { return rows('outboundDispatches', max, 'dispatchedAt'); }
export async function saveAuditLogToFirestore(record: StoredRow): Promise<void> { saveRecord('auditLogs', record); }
