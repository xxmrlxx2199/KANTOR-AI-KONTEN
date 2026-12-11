import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clapperboard,
  Coffee,
  FolderOpen,
  Send,
  Terminal,
  X,
} from 'lucide-react';
import type { AgentDesk, AgentStatus, ConnectionMode } from '../types/office';

interface AgentDrawerProps {
  agent: AgentDesk | null;
  connectionMode: ConnectionMode;
  onClose: () => void;
  onSendCommand: (agentId: string, prompt: string) => Promise<{ ok: boolean; via: 'live' | 'mock' }>;
  onChangeStatus: (agentId: string, status: AgentStatus) => void;
}

const STATUS_META: Record<
  AgentStatus,
  { label: string; icon: React.ReactNode; className: string }
> = {
  working: {
    label: 'WORKING',
    icon: <Clapperboard size={14} />,
    className: 'status-working',
  },
  waiting_approval: {
    label: 'WAITING ACC',
    icon: <AlertTriangle size={14} />,
    className: 'status-waiting_approval',
  },
  done: {
    label: 'DONE',
    icon: <CheckCircle2 size={14} />,
    className: 'status-done',
  },
  idle: {
    label: 'IDLE',
    icon: <Coffee size={14} />,
    className: 'status-idle',
  },
};

export const AgentDrawer: React.FC<AgentDrawerProps> = ({
  agent,
  connectionMode,
  onClose,
  onSendCommand,
  onChangeStatus,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isSending, setIsSending] = useState(false);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agent?.logs.length, agent?.id]);

  if (!agent) return null;

  const meta = STATUS_META[agent.status];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isSending) return;
    setIsSending(true);
    const text = prompt;
    setPrompt('');
    await onSendCommand(agent.id, text);
    setIsSending(false);
  };

  return (
    <aside className="agent-drawer" aria-label={`Panel perintah ${agent.projectName}`}>
      <div className="drawer-header">
        <div className="drawer-title-group">
          <div className="drawer-division-row">
            <span className="drawer-division-tag">{agent.divisionName}</span>
            <span className={`status-pill ${meta.className}`}>
              {meta.icon}
              <span>{meta.label}</span>
            </span>
          </div>
          <h2 className="drawer-project-name">{agent.projectName}</h2>
          <div className="drawer-path">
            <FolderOpen size={13} />
            <code>{agent.localPath}</code>
          </div>
          <p className="drawer-focus">{agent.focus}</p>
        </div>
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          title="Tutup panel"
          aria-label="Tutup panel"
        >
          <X size={18} />
        </button>
      </div>

      <div className="drawer-status-bar">
        <span className="status-bar-label">Status Saat Ini:</span>
        <span className="status-bar-text">{agent.statusText}</span>
      </div>

      {/* Animasi & Status Tester */}
      <div className="drawer-sim-controls">
        <span className="sim-label">Test Animasi:</span>
        <div className="sim-buttons">
          {(['idle', 'working', 'waiting_approval', 'done'] as AgentStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onChangeStatus(agent.id, st)}
              className={`sim-btn ${agent.status === st ? 'active' : ''}`}
            >
              {st === 'waiting_approval' ? 'WAITING ACC' : st.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Logs */}
      <div className="drawer-logs-section">
        <div className="logs-header">
          <div className="logs-title">
            <Terminal size={14} />
            <span>Log Aktivitas Terakhir</span>
          </div>
          <span className="logs-updated">Update: {agent.lastUpdated}</span>
        </div>
        <div className="logs-terminal">
          {agent.logs.length === 0 ? (
            <div className="log-empty">Belum ada log aktivitas.</div>
          ) : (
            agent.logs.map((log) => (
              <div key={log.id} className={`log-line log-${log.level}`}>
                <span className="log-time">[{log.timestamp}]</span>
                <span className="log-msg">{log.message}</span>
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>
      </div>

      {/* Prompt Input Form */}
      <div className="drawer-command-section">
        <div className="quick-prompts">
          {agent.quickPrompts.map((qp) => (
            <button
              key={qp}
              type="button"
              className="quick-prompt-chip"
              onClick={() => setPrompt(qp)}
            >
              {qp}
            </button>
          ))}
        </div>

        <form className="command-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="command-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`Suruh ${agent.projectName}... (kirim ke :4100)`}
            disabled={isSending}
          />
          <button
            type="submit"
            className="command-submit-btn"
            disabled={!prompt.trim() || isSending}
          >
            <Send size={15} />
            <span>{isSending ? 'Kirim...' : 'Kirim'}</span>
          </button>
        </form>
        <div className="command-footer-note">
          Target API: <code>POST http://localhost:4100/api/agents/{agent.id}/command</code>{' '}
          ({connectionMode === 'live' ? 'Live Bridge' : 'Simulasi Mock'})
        </div>
      </div>
    </aside>
  );
};
