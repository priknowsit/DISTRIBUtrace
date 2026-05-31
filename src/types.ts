export interface SecurityEvent {
  id: string;
  timestamp: string;
  source: 'Firewall' | 'IDS' | 'Authentication' | 'Endpoint';
  clientIp: string;
  riskScore: number;
  payload: string;
  status: 'pending' | 'processed' | 'failed' | 'dlq';
  retryCount: number;
  workerId?: number;
}

export interface Worker {
  id: number;
  name: string;
  status: 'active' | 'failed';
  processedCount: number;
  failedCount: number;
  cpu: number;
  memory: number;
  activeThreads: number;
  lastHeartbeat: string;
}

export interface Metrics {
  eventsProcessedTotal: number;
  eventsFailedTotal: number;
  queueDepth: number;
  dlqDepth: number;
  p95LatencyMs: number;
  totalAlerts: number;
  totalIncidents: number;
  ingestionRate: number; // events/sec
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  component: 'Ingestion' | 'RedisStream' | 'WorkerPool' | 'CorrelationEngine' | 'PostgreSQL' | 'RecoverySystem';
  message: string;
}

export interface DbResultRow {
  id: string;
  timestamp: string;
  source?: string;
  client_ip: string;
  risk_score: number;
  alert_type?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status?: string;
  correlated_incident_id?: string;
  rule_triggered?: string;
}

export interface CodeFile {
  name: string;
  path: string;
  language: 'python' | 'cpp' | 'sql' | 'yaml' | 'json' | 'bash';
  content: string;
  explanation: string;
}
