export type AgentStatus = 'idle' | 'working' | 'waiting_approval' | 'done';

export type LogLevel = 'info' | 'cmd' | 'success' | 'warn' | 'error';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
}

export interface AgentPalette {
  shirt: string;
  shirtShadow: string;
  hair: string;
  skin: string;
  accent: string;
  deskZone: string;
}

export interface AgentDesk {
  id: string;
  deskNumber: number;
  divisionName: string;
  projectName: string;
  localPath: string;
  focus: string;
  status: AgentStatus;
  statusText: string;
  speechBubble?: string;
  lastUpdated: string;
  logs: LogEntry[];
  palette: AgentPalette;
  propType: 'command' | 'ai-core' | 'extension' | 'vr' | 'tools';
  quickPrompts: string[];
}

export type ConnectionMode = 'live' | 'connecting' | 'mock';

export interface WsServerMessage {
  type: 'init' | 'agent_update' | 'agent_log' | 'pong';
  agents?: AgentDesk[];
  agentId?: string;
  status?: AgentStatus;
  statusText?: string;
  speechBubble?: string;
  log?: LogEntry;
}
