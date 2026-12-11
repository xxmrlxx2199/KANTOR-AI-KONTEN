const ROOM_DEFS = [
  {
    id: 'web-command-center',
    name: 'Web Command Center',
    color: '#6a55c9',
    agents: [
      { key: 'ketua', name: 'Agent 1 Fitur', label: 'Agent 1 Fitur · Web CC', role: 'Web CC · Fitur', kind: 'ketua', match: null },
      { key: 'wcc-security', name: 'Agent 2 Security', label: 'Agent 2 Security · Web CC', role: 'Web CC · Security', kind: 'tim', match: /security|audit|auth|token|xss|csrf/i },
    ],
  },
  {
    id: 'jarvis-ai',
    name: 'Jarvis AI',
    color: '#3f6fd1',
    agents: [
      { key: 'jarvis-core', name: 'Agent Jarvis', label: 'Agent Jarvis · Jarvis AI', role: 'Jarvis · AI Core', kind: 'tim', match: null },
      { key: 'jarvis-fitur', name: 'Agent 2 Fitur', label: 'Agent 2 Fitur · Jarvis AI', role: 'Jarvis · Fitur', kind: 'tim', match: /fitur|feature|otomasi|ui|dashboard/i },
      { key: 'jarvis-security', name: 'Agent 3 Security', label: 'Agent 3 Security · Jarvis AI', role: 'Jarvis · Security', kind: 'tim', match: /security|audit|guard|safety/i },
    ],
  },
  {
    id: 'extension-repost',
    name: 'Extension Repost',
    color: '#2f9a6d',
    agents: [
      { key: 'ext-core', name: 'Agent 1 Ext', label: 'Agent 1 Ext · Extension', role: 'Extension · MV3', kind: 'tim', match: null },
      { key: 'ext-publisher', name: 'Agent 2 Pub', label: 'Agent 2 Pub · Extension', role: 'Extension · Publisher', kind: 'tim', match: /publish|repost|store|upload|sosmed/i },
      { key: 'ext-security', name: 'Agent 3 Sec', label: 'Agent 3 Sec · Extension', role: 'Extension · Security', kind: 'tim', match: /security|audit|csp|permission|manifest/i },
    ],
  },
  {
    id: 'vr-project',
    name: 'VR Project',
    color: '#d9772f',
    agents: [
      { key: 'vr-dev', name: 'Agent 1 VR', label: 'Agent 1 VR · VR Project', role: 'VR · WebXR Dev', kind: 'tim', match: null },
    ],
  },
  {
    id: 'tools-on-off-skill',
    name: 'Tools On Off Skill',
    color: '#c2417a',
    agents: [
      { key: 'tools-skill', name: 'Skill Manager', label: 'Skill Manager · Tools', role: 'Tools · Skill Switch', kind: 'tim', match: null },
    ],
  },
];

export function getOfficePageConfig() {
  const allAgents = ROOM_DEFS.flatMap((r) =>
    r.agents.map((a) => ({ ...a, projectId: r.id, projectName: r.name, color: r.color }))
  );
  const ketuaCfg = allAgents[0];
  const teamCfg = allAgents.slice(1);

  return {
    title: 'Kantor AI (5 Ruangan · 10 Agent)',
    ketua: ketuaCfg.name,
    team: teamCfg.map((a) => a.name),
    rooms: ROOM_DEFS.map((r) => ({
      id: r.id,
      name: r.name,
      color: r.color,
      agents: r.agents.map((a) => ({
        key: a.key,
        name: a.name,
        role: a.role,
        kind: a.kind,
      })),
    })),
    colors: {
      ketua: ROOM_DEFS[0].color,
      team: teamCfg.map((a) => a.color),
      freelancers: ['#0f8fa3', '#9a7418', '#4f7d3a', '#8a4fa8'],
    },
    spare_desks: 0,
  };
}

function toActivity(status) {
  if (status === 'coding') return 'coding';
  if (status === 'reading') return 'reading';
  return null;
}

function formatLogs(logs) {
  return (logs || [])
    .slice(-8)
    .reverse()
    .map((l) => ({
      t: l.timestamp || new Date().toISOString(),
      kind: l.stream === 'stderr' ? 'error' : 'tool',
      text: l.text || l.line || l.message || '',
      tool: l.stream === 'system' ? 'Agent' : 'Terminal',
    }));
}

function pickActiveAgentKey(room, project) {
  const explicit = project?.activeRun?.agentKey;
  if (explicit && room.agents.some((a) => a.key === explicit)) {
    return explicit;
  }
  const text = `${project?.activeRun?.prompt || ''} ${project?.statusReason || ''}`;
  for (const agent of room.agents) {
    if (agent.match && agent.match.test(text)) {
      return agent.key;
    }
  }
  return room.agents[0].key;
}

export function buildOffice3dState(projectStore) {
  const now = new Date().toISOString();
  const projects = Array.from(projectStore.values());
  const byId = new Map(projects.map((p) => [p.id, p]));

  let ketua = null;
  const team = [];

  for (const room of ROOM_DEFS) {
    const p = byId.get(room.id) || {
      id: room.id,
      name: room.name,
      status: 'idle',
      statusReason: 'Ready',
      recentLogs: [],
      git: {},
    };
    const isProjectWorking = p.status !== 'idle' || Boolean(p.activeRun);
    const activeKey = isProjectWorking ? pickActiveAgentKey(room, p) : null;

    for (const agentMeta of room.agents) {
      const working = isProjectWorking && agentMeta.key === activeKey;
      const activity = working ? toActivity(p.status) || 'coding' : null;
      const lastLogs = formatLogs(p.recentLogs);

      if (agentMeta.kind === 'ketua') {
        ketua = {
          key: agentMeta.key,
          name: agentMeta.name,
          label: agentMeta.label,
          role: agentMeta.role,
          kind: 'ketua',
          agent_type: room.id,
          project_name: room.name,
          color: room.color,
          state: working ? 'bekerja' : 'santai',
          activity,
          session: p.activeRun?.runId?.slice(0, 8) || p.git?.branch || 'master',
          updated: p.lastActivityAt || now,
          last: lastLogs,
          tools: p.recentLogs?.length || 0,
          tokens: 0,
          waiting_on: projects.filter((pr) => pr.id !== 'web-command-center' && (pr.status !== 'idle' || pr.activeRun)).length,
          other_sessions: 0,
          sessions: 1,
          todos: {
            items: projects.map((pr) => ({
              content: `${pr.name} (${pr.git?.branch || 'no-git'}${pr.git?.dirtyCount ? `, ${pr.git.dirtyCount} ubahan` : ''})`,
              status: pr.status !== 'idle' || pr.activeRun ? 'in_progress' : 'completed',
            })),
            at: now,
            source: 'git-watcher',
          },
        };
      } else {
        team.push({
          key: agentMeta.key,
          name: agentMeta.name,
          label: agentMeta.label,
          role: agentMeta.role,
          kind: 'tim',
          color: room.color,
          state: working ? 'bekerja' : 'santai',
          activity,
          task: working ? (p.activeRun?.prompt || p.statusReason || room.name) : `${room.name} · Standby`,
          agent_type: room.id,
          project_name: room.name,
          tools: p.recentLogs?.length || 0,
          started: p.activeRun?.startedAt || p.lastActivityAt || null,
          updated: p.lastActivityAt || now,
          last: lastLogs,
          run: working
            ? {
                id: p.activeRun?.runId || `${room.id}-run`,
                task: p.activeRun?.prompt || p.statusReason || room.name,
                agent_type: room.id,
                tools: p.recentLogs?.length || 0,
                tokens: 0,
                started: p.activeRun?.startedAt || p.lastActivityAt || now,
                last: lastLogs,
              }
            : null,
        });
      }
    }
  }

  const feed = [];
  for (const room of ROOM_DEFS) {
    const p = byId.get(room.id);
    if (!p) continue;
    const activeKey = pickActiveAgentKey(room, p);
    const activeMeta = room.agents.find((a) => a.key === activeKey) || room.agents[0];
    for (const l of (p.recentLogs || []).slice(-12)) {
      feed.push({
        t: l.timestamp || now,
        who: activeMeta.key,
        name: activeMeta.label,
        color: room.color,
        kind: l.stream === 'system' ? 'assign' : 'tool',
        text: l.text || l.line || '',
        tool: room.name,
      });
    }
    if (p.lastFileEvent) {
      feed.push({
        t: p.lastFileEvent.timestamp || now,
        who: activeMeta.key,
        name: activeMeta.label,
        color: room.color,
        kind: 'tool',
        text: `${p.lastFileEvent.event}: ${p.lastFileEvent.file}`,
        tool: 'FileWatcher',
      });
    }
  }
  feed.sort((a, b) => (a.t < b.t ? 1 : a.t > b.t ? -1 : 0));

  const runs = projects
    .filter((p) => p.activeRun || p.lastActivityAt)
    .map((p) => {
      const room = ROOM_DEFS.find((r) => r.id === p.id) || ROOM_DEFS[0];
      const activeKey = pickActiveAgentKey(room, p);
      const activeMeta = room.agents.find((a) => a.key === activeKey) || room.agents[0];
      const working = p.status !== 'idle' || Boolean(p.activeRun);
      const failed = !working && ((p.lastRunExitCode && p.lastRunExitCode !== 0) || Boolean(p.lastRunError));
      return {
        id: p.activeRun?.runId || p.id,
        who: activeMeta.key,
        name: activeMeta.name,
        label: activeMeta.label,
        color: room.color,
        kind: activeMeta.kind,
        agent_type: p.id,
        task: p.activeRun?.prompt || p.statusReason || 'Memantau folder proyek',
        status: working ? 'bekerja' : failed ? 'terhenti' : 'selesai',
        started: p.activeRun?.startedAt || p.lastActivityAt || now,
        ended: working ? null : p.lastActivityAt || now,
        tools: p.recentLogs?.length || 0,
      };
    });

  const activeCount = [ketua, ...team].filter((c) => c && c.state === 'bekerja').length;

  return {
    app: 'kantor-agent',
    version: '2.0.0',
    now,
    project: 'Kantor AI (5 Ruangan · 10 Agent)',
    names: [ketua.name, ...team.map((t) => t.name)].join('|'),
    transcripts: true,
    ketua,
    team,
    freelancers: [],
    feed: feed.slice(0, 60),
    runs,
    stats: {
      active: activeCount,
      freelancers: 0,
      total: projects.length,
      recent_starts: runs.map((r) => r.started),
      sessions_active: activeCount,
    },
    spare_desks: 0,
    public_url: null,
  };
}
