import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_MOCK_AGENTS } from '../data/mockAgents';
import type {
  AgentDesk,
  AgentStatus,
  ConnectionMode,
  LogEntry,
  LogLevel,
  WsServerMessage,
} from '../types/office';
import { playAlertChime } from '../utils/sound';

const BACKEND_HTTP_URL = 'http://localhost:4100';
const BACKEND_WS_URL = 'ws://localhost:4100';

function nowTime(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function makeLog(level: LogLevel, message: string): LogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: nowTime(),
    level,
    message,
  };
}

export function useOfficeBridge(soundEnabled: boolean) {
  const [agents, setAgents] = useState<AgentDesk[]>(INITIAL_MOCK_AGENTS);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('connecting');
  const [lastSyncNote, setLastSyncNote] = useState<string>('Menghubungkan ke localhost:4100...');

  const wsRef = useRef<WebSocket | null>(null);
  const mockTimersRef = useRef<number[]>([]);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const clearMockTimers = useCallback(() => {
    mockTimersRef.current.forEach((id) => window.clearTimeout(id));
    mockTimersRef.current = [];
  }, []);

  const appendLog = useCallback(
    (agentId: string, entry: LogEntry, nextStatus?: AgentStatus, statusText?: string, speechBubble?: string) => {
      setAgents((prev) =>
        prev.map((agent) => {
          if (agent.id !== agentId) return agent;
          const transitionedToAlert =
            nextStatus === 'waiting_approval' && agent.status !== 'waiting_approval';
          if (transitionedToAlert) {
            playAlertChime(soundEnabledRef.current);
          }
          return {
            ...agent,
            status: nextStatus ?? agent.status,
            statusText: statusText ?? agent.statusText,
            speechBubble:
              nextStatus === 'waiting_approval'
                ? speechBubble ?? agent.speechBubble ?? 'Pilih Konsep!'
                : nextStatus === 'done'
                  ? speechBubble ?? 'Selesai!'
                  : nextStatus
                    ? undefined
                    : agent.speechBubble,
            lastUpdated: entry.timestamp,
            logs: [...agent.logs.slice(-49), entry],
          };
        })
      );
    },
    []
  );

  const connect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setConnectionMode('connecting');
    setLastSyncNote('Menghubungkan ke ws://localhost:4100...');

    let settled = false;
    try {
      const ws = new WebSocket(BACKEND_WS_URL);
      wsRef.current = ws;

      const connectTimeout = window.setTimeout(() => {
        if (!settled && ws.readyState !== WebSocket.OPEN) {
          settled = true;
          ws.close();
          setConnectionMode('mock');
          setLastSyncNote('Backend :4100 belum aktif — Mock Mode aktif');
        }
      }, 1800);

      ws.onopen = async () => {
        settled = true;
        window.clearTimeout(connectTimeout);
        setConnectionMode('live');
        setLastSyncNote('Terhubung ke Backend Bridge (localhost:4100)');

        try {
          const res = await fetch(`${BACKEND_HTTP_URL}/api/agents`);
          if (res.ok) {
            const data = (await res.json()) as { agents?: AgentDesk[] } | AgentDesk[];
            const list = Array.isArray(data) ? data : data.agents;
            if (Array.isArray(list) && list.length > 0) {
              setAgents(list);
            }
          }
        } catch {
          // Rely on WS init payload if REST /api/agents is not implemented yet
        }
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as WsServerMessage;
          if (msg.type === 'init' && Array.isArray(msg.agents) && msg.agents.length > 0) {
            setAgents(msg.agents);
          } else if (msg.type === 'agent_update' && msg.agentId) {
            setAgents((prev) =>
              prev.map((a) => {
                if (a.id !== msg.agentId) return a;
                if (msg.status === 'waiting_approval' && a.status !== 'waiting_approval') {
                  playAlertChime(soundEnabledRef.current);
                }
                return {
                  ...a,
                  status: msg.status ?? a.status,
                  statusText: msg.statusText ?? a.statusText,
                  speechBubble: msg.speechBubble ?? a.speechBubble,
                  lastUpdated: nowTime(),
                };
              })
            );
          } else if (msg.type === 'agent_log' && msg.agentId && msg.log) {
            appendLog(msg.agentId, msg.log, msg.status, msg.statusText, msg.speechBubble);
          }
        } catch {
          // Ignore malformed WS frames
        }
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(connectTimeout);
          setConnectionMode('mock');
          setLastSyncNote('Backend :4100 belum aktif — Mock Mode aktif');
        }
      };

      ws.onclose = () => {
        if (settled) {
          setConnectionMode((current) => {
            if (current === 'live') {
              setLastSyncNote('Koneksi :4100 terputus — beralih ke Mock Mode');
              return 'mock';
            }
            return current;
          });
        }
      };
    } catch {
      setConnectionMode('mock');
      setLastSyncNote('Backend :4100 belum aktif — Mock Mode aktif');
    }
  }, [appendLog]);

  useEffect(() => {
    connect();
    return () => {
      clearMockTimers();
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect, clearMockTimers]);

  const simulateMockCommand = useCallback(
    (agentId: string, prompt: string) => {
      appendLog(
        agentId,
        makeLog('cmd', `> studio "${prompt}"`),
        'working',
        `Mengerjakan: ${prompt}`
      );

      const t1 = window.setTimeout(() => {
        appendLog(
          agentId,
          makeLog('info', 'Membaca brief & konteks aset di C:\\KANTOR AI\\studio...'),
          'working',
          'Menyiapkan konsep, naskah, & aset...'
        );
      }, 1400);

      const t2 = window.setTimeout(() => {
        appendLog(
          agentId,
          makeLog('info', 'Menyusun scene motlab & sinkronisasi audio...'),
          'working',
          `Memproses: ${prompt.slice(0, 36)}${prompt.length > 36 ? '...' : ''}`
        );
      }, 3000);

      const t3 = window.setTimeout(() => {
        appendLog(
          agentId,
          makeLog('success', `Tugas "${prompt}" selesai. Menunggu review!`),
          'waiting_approval',
          `Menunggu ACC: ${prompt}`,
          'Pilih Konsep / ACC!'
        );
      }, 5000);

      mockTimersRef.current.push(t1, t2, t3);
    },
    [appendLog]
  );

  const sendCommand = useCallback(
    async (agentId: string, prompt: string): Promise<{ ok: boolean; via: 'live' | 'mock' }> => {
      const trimmed = prompt.trim();
      if (!trimmed) return { ok: false, via: 'mock' };

      if (connectionMode === 'live') {
        appendLog(agentId, makeLog('cmd', `> studio "${trimmed}"`), 'working', `Mengirim perintah ke kru...`);
        try {
          const res = await fetch(`${BACKEND_HTTP_URL}/api/agents/${agentId}/command`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: trimmed }),
          });
          if (res.ok) {
            return { ok: true, via: 'live' };
          }
          appendLog(
            agentId,
            makeLog('warn', `Backend merespons ${res.status}, menjalankan simulasi lokal.`)
          );
        } catch {
          appendLog(
            agentId,
            makeLog('warn', 'Gagal menghubungi POST :4100, menjalankan simulasi lokal.')
          );
        }
      }

      simulateMockCommand(agentId, trimmed);
      return { ok: true, via: 'mock' };
    },
    [connectionMode, appendLog, simulateMockCommand]
  );

  const setAgentStatus = useCallback(
    (agentId: string, status: AgentStatus, customBubble?: string) => {
      const statusLabels: Record<AgentStatus, string> = {
        idle: 'Standby di studio menunggu brief/revisi',
        working: 'Sedang memproduksi konsep, VO, atau animasi motlab...',
        waiting_approval: customBubble ?? 'Menunggu pilihan konsep / ACC user!',
        done: 'Produksi / render selesai!',
      };

      const logLevel: LogLevel =
        status === 'waiting_approval' ? 'warn' : status === 'idle' ? 'info' : 'success';

      appendLog(
        agentId,
        makeLog(logLevel, `[Status] Beralih ke mode ${status.toUpperCase()}`),
        status,
        statusLabels[status],
        status === 'waiting_approval'
          ? customBubble ?? 'Pilih Konsep!'
          : status === 'done'
            ? 'Selesai!'
            : undefined
      );
    },
    [appendLog]
  );

  return {
    agents,
    connectionMode,
    lastSyncNote,
    reconnect: connect,
    sendCommand,
    setAgentStatus,
  };
}
