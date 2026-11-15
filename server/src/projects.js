import fs from 'node:fs';

/**
 * Target project definitions matching KANTOR_AI_README.md.
 */
export const TARGET_PROJECTS = [
  {
    id: 'web-command-center',
    name: 'Web Command Center Humas',
    desk: 'Meja 1 (Command)',
    role: 'UI/UX dashboard, integrasi API, deployment',
    path: 'C:\\Web Command Center Humas',
  },
  {
    id: 'jarvis-ai',
    name: 'Jarvis AI',
    desk: 'Meja 2 (AI Core)',
    role: 'Asisten AI, otomasi, security audit',
    path: 'C:\\Jarvis AI',
  },
  {
    id: 'extension-repost',
    name: 'Extension Repost Humas',
    desk: 'Meja 3 (Growth)',
    role: 'Chrome Extension MV3, publisher & security',
    path: 'C:\\Extension Repost Humas',
  },
  {
    id: 'vr-project',
    name: 'VR Project',
    desk: 'Meja 4 (Immersive)',
    role: 'Meta Quest 3S WebXR dev',
    path: 'C:\\VR Project',
  },
  {
    id: 'tools-on-off-skill',
    name: 'Tools On Off Skill',
    desk: 'Meja 5 (Tools)',
    role: 'Skill switcher & utilitas lokal',
    path: 'C:\\Tools On Off Skill',
  },
];

const MAX_RECENT_LOGS = 50;

/**
 * Create in-memory state map keyed by projectId.
 * @returns {Map<string, object>}
 */
export function createProjectStore() {
  const store = new Map();

  for (const project of TARGET_PROJECTS) {
    const exists = fs.existsSync(project.path);
    store.set(project.id, {
      ...project,
      exists,
      status: 'idle', // 'idle' | 'coding' | 'reading'
      statusReason: exists ? 'Ready' : 'Directory not found',
      lastFileEvent: null, // { event, file, timestamp }
      lastActivityAt: null,
      git: {
        isRepo: false,
        branch: null,
        dirtyCount: 0,
        changedFiles: [],
        lastCommit: null,
        checkedAt: null,
      },
      activeRun: null, // { runId, prompt, startedAt }
      recentLogs: [],
    });
  }

  return store;
}

/**
 * Append a log entry to a project's bounded ring buffer.
 * @param {object} projectState
 * @param {object} entry
 */
export function appendProjectLog(projectState, entry) {
  projectState.recentLogs.push(entry);
  if (projectState.recentLogs.length > MAX_RECENT_LOGS) {
    projectState.recentLogs.shift();
  }
}

/**
 * Serialize project store into a plain array safe for JSON / WS payloads.
 * @param {Map<string, object>} store
 * @returns {object[]}
 */
export function serializeProjects(store) {
  return Array.from(store.values());
}
