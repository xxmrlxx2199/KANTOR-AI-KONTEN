import { useMemo, useState } from 'react';
import {
  Activity,
  RefreshCw,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AgentDrawer } from './components/AgentDrawer';
import { OfficeCanvas } from './components/OfficeCanvas';
import { useOfficeBridge } from './hooks/useOfficeBridge';
import type { AgentStatus } from './types/office';

export function App() {
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const {
    agents,
    connectionMode,
    lastSyncNote,
    reconnect,
    sendCommand,
    setAgentStatus,
  } = useOfficeBridge(soundEnabled);

  const selectedAgent = useMemo(
    () => agents.find((a) => a.id === selectedAgentId) ?? null,
    [agents, selectedAgentId]
  );

  const statusCounts = useMemo(() => {
    const counts: Record<AgentStatus, number> = {
      working: 0,
      waiting_approval: 0,
      done: 0,
      idle: 0,
    };
    agents.forEach((a) => {
      counts[a.status] = (counts[a.status] || 0) + 1;
    });
    return counts;
  }, [agents]);

  return (
    <div className="app-shell">
      <header className="top-hud">
        <div className="hud-brand">
          <div className="brand-badge">MV</div>
          <div>
            <h1 className="brand-title">AI VIDEO MOTION STUDIO // KANTOR AI</h1>
            <p className="brand-subtitle">{lastSyncNote}</p>
          </div>
        </div>

        <div className="hud-controls">
          <div className="status-counters">
            <span className="counter-chip working">
              Working: {statusCounts.working}
            </span>
            <span className={`counter-chip waiting_approval ${statusCounts.waiting_approval > 0 ? 'pulse' : ''}`}>
              Waiting ACC: {statusCounts.waiting_approval}
            </span>
            <span className="counter-chip done">
              Done: {statusCounts.done}
            </span>
            <span className="counter-chip idle">
              Idle: {statusCounts.idle}
            </span>
          </div>

          <div
            className={`connection-pill ${connectionMode}`}
            title="Status koneksi ke Backend Orchestrator (http://localhost:4100)"
          >
            {connectionMode === 'live' ? (
              <Wifi size={14} />
            ) : connectionMode === 'connecting' ? (
              <Activity size={14} />
            ) : (
              <WifiOff size={14} />
            )}
            <span>
              {connectionMode === 'live'
                ? 'LIVE :4100'
                : connectionMode === 'connecting'
                  ? 'CONNECTING...'
                  : 'MOCK MODE'}
            </span>
          </div>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={reconnect}
            title="Coba hubungkan ulang ke localhost:4100"
            aria-label="Reconnect backend"
          >
            <RefreshCw size={15} />
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${soundEnabled ? 'active' : ''}`}
            onClick={() => setSoundEnabled((v) => !v)}
            title={soundEnabled ? 'Matikan suara notifikasi' : 'Aktifkan suara notifikasi'}
            aria-label="Toggle notification sound"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </header>

      <main className={`office-workspace ${selectedAgent ? 'with-drawer' : ''}`}>
        <section className="office-stage">
          <OfficeCanvas
            agents={agents}
            selectedAgentId={selectedAgentId}
            onSelectAgent={(id) => setSelectedAgentId(id)}
          />

          <div className="desk-quick-strip" aria-label="Daftar cepat 6 meja kru studio">
            {agents.map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgentId(agent.id)}
                className={`desk-strip-card ${
                  selectedAgentId === agent.id ? 'selected' : ''
                } ${agent.status === 'waiting_approval' ? 'has-alert' : ''}`}
              >
                <span
                  className="strip-dot"
                  style={{ backgroundColor: agent.palette.accent }}
                />
                <div className="strip-info">
                  <span className="strip-name">{agent.projectName}</span>
                  <span className={`strip-status status-${agent.status}`}>
                    {agent.status.toUpperCase()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {selectedAgent && (
          <AgentDrawer
            agent={selectedAgent}
            connectionMode={connectionMode}
            onClose={() => setSelectedAgentId(null)}
            onSendCommand={sendCommand}
            onChangeStatus={setAgentStatus}
          />
        )}
      </main>
    </div>
  );
}

export default App;
