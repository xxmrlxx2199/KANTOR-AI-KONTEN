import fs from 'node:fs';
import path from 'node:path';
import chokidar from 'chokidar';
import { getGitStatus } from './git.js';
import { appendProjectLog, STUDIO_ROOT, WORKSPACE_ROOT } from './projects.js';

const INACTIVITY_RESET_MS = 10000;
const GIT_DEBOUNCE_MS = 900;
const GIT_POLL_INTERVAL_MS = 20000;

const IGNORED_PATTERNS = [
  /(^|[\\/])node_modules([\\/]|$)/,
  /(^|[\\/])\.git[\\/](objects|logs|hooks|refs)([\\/]|$)/,
  /(^|[\\/])(dist|build|\.next|\.cache|\.venv|__pycache__)([\\/]|$)/,
  /\.tmp$/i,
];

function formatTimeShort(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function inferStudioCrewId(relativeFile, event) {
  const norm = relativeFile.replace(/\\/g, '/').toLowerCase();
  if (norm.startsWith('output/') || norm.endsWith('.mp4')) {
    return norm.includes('-v2') || norm.includes('-v3') || norm.includes('revisi')
      ? 'editor-revisi'
      : 'animator-render';
  }
  if (norm.startsWith('assets/sfx/') || norm.includes('/audio/') || /\.(wav|mp3|ogg)$/i.test(norm)) {
    return 'sound-engineer';
  }
  if (norm.endsWith('brief.md')) {
    return 'konsep-sutradara';
  }
  if (norm.endsWith('storyboard.md') || norm.endsWith('script.json')) {
    return 'penulis-naskah';
  }
  if (norm.includes('/motlab/') || /\.(tsx|ts|jsx|js|svg|png)$/i.test(norm)) {
    return event === 'change' ? 'animator-render' : 'animator-render';
  }
  return 'kepala-studio';
}

function inferStatusFromFile(relativeFile, fullPath) {
  const norm = relativeFile.replace(/\\/g, '/').toLowerCase();
  if (norm.startsWith('output/') && norm.endsWith('.mp4')) {
    return {
      status: 'done',
      reason: `Render MP4 selesai: ${path.basename(relativeFile)}`,
      bubble: 'MP4 Siap!',
      autoResetIdle: false,
    };
  }
  if (norm.endsWith('brief.md')) {
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (/opsi\s*a|opsi\s*b|menunggu\s*pilihan|waiting\s*approval/i.test(content)) {
        return {
          status: 'waiting_approval',
          reason: '3 opsi konsep siap dipilih di brief.md',
          bubble: 'Pilih Konsep!',
          autoResetIdle: false,
        };
      }
    } catch {
      // Ignore transient read error
    }
  }
  return {
    status: 'working',
    reason: `Update studio: ${relativeFile}`,
    bubble: undefined,
    autoResetIdle: true,
  };
}

/**
 * Watch C:\KANTOR AI\studio\ and update studio crew desks in real time.
 * @param {Map<string, object>} projectStore
 * @param {(payload: object) => void} broadcast
 * @returns {{ refreshAllGit: () => Promise<void>, close: () => Promise<void> }}
 */
export function startWatchers(projectStore, broadcast) {
  fs.mkdirSync(STUDIO_ROOT, { recursive: true });
  const inactivityTimers = new Map();
  const gitDebounceTimers = new Map();

  function clearInactivityTimer(crewId) {
    const existing = inactivityTimers.get(crewId);
    if (existing) {
      clearTimeout(existing);
      inactivityTimers.delete(crewId);
    }
  }

  function scheduleIdleReset(project) {
    clearInactivityTimer(project.id);
    const timer = setTimeout(() => {
      inactivityTimers.delete(project.id);
      if (project.activeRun) return;
      if (project.status === 'working') {
        project.status = 'idle';
        project.speechBubble = undefined;
        project.statusReason = 'Standby di studio';
        broadcast({
          type: 'project:status',
          projectId: project.id,
          status: project.status,
          statusReason: project.statusReason,
          lastActivityAt: project.lastActivityAt,
        });
        broadcast({
          type: 'agent_update',
          agentId: project.id,
          status: project.status,
          statusText: project.statusReason,
        });
      }
    }, INACTIVITY_RESET_MS);
    inactivityTimers.set(project.id, timer);
  }

  async function refreshAllGit() {
    const git = await getGitStatus(WORKSPACE_ROOT);
    for (const project of projectStore.values()) {
      const changed =
        project.git.branch !== git.branch ||
        project.git.dirtyCount !== git.dirtyCount ||
        project.git.lastCommit !== git.lastCommit;
      project.git = git;
      if (changed) {
        broadcast({
          type: 'project:git',
          projectId: project.id,
          git,
        });
      }
    }
  }

  function scheduleGitRefresh() {
    const existing = gitDebounceTimers.get('studio');
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      gitDebounceTimers.delete('studio');
      refreshAllGit();
    }, GIT_DEBOUNCE_MS);
    gitDebounceTimers.set('studio', timer);
  }

  function handleStudioFileEvent(event, filePath) {
    const relativeFile = path.relative(STUDIO_ROOT, filePath) || path.basename(filePath);
    if (!relativeFile || relativeFile.endsWith('README.md') || relativeFile.endsWith('.gitkeep')) {
      return;
    }

    const crewId = inferStudioCrewId(relativeFile, event);
    const project = projectStore.get(crewId);
    if (!project) return;

    const timestamp = new Date().toISOString();
    project.lastFileEvent = { event, file: relativeFile, timestamp };
    project.lastActivityAt = timestamp;

    if (!project.activeRun) {
      const next = inferStatusFromFile(relativeFile, filePath);
      project.status = next.status;
      project.statusReason = next.reason;
      project.speechBubble = next.bubble;

      const logEntry = {
        runId: 'watcher',
        stream: 'system',
        text: `[Studio] ${event}: ${relativeFile}`,
        timestamp,
      };
      appendProjectLog(project, logEntry);

      broadcast({
        type: 'project:status',
        projectId: project.id,
        status: project.status,
        statusReason: project.statusReason,
        speechBubble: project.speechBubble,
        lastFileEvent: project.lastFileEvent,
        lastActivityAt: project.lastActivityAt,
      });

      broadcast({
        type: 'agent_log',
        agentId: project.id,
        status: project.status,
        statusText: project.statusReason,
        speechBubble: project.speechBubble,
        log: {
          id: `w-${Date.now()}`,
          timestamp: formatTimeShort(timestamp),
          level: next.status === 'done' ? 'success' : next.status === 'waiting_approval' ? 'warn' : 'info',
          message: logEntry.text,
        },
      });

      if (next.autoResetIdle) {
        scheduleIdleReset(project);
      } else {
        clearInactivityTimer(project.id);
      }
    }

    scheduleGitRefresh();
  }

  const watcher = chokidar.watch(STUDIO_ROOT, {
    ignored: IGNORED_PATTERNS,
    ignoreInitial: true,
    persistent: true,
    depth: 5,
    awaitWriteFinish: {
      stabilityThreshold: 250,
      pollInterval: 100,
    },
  });

  watcher
    .on('add', (filePath) => handleStudioFileEvent('add', filePath))
    .on('change', (filePath) => handleStudioFileEvent('change', filePath))
    .on('unlink', (filePath) => handleStudioFileEvent('unlink', filePath))
    .on('error', (err) => {
      console.warn(`[watcher:studio] ${err.message}`);
    });

  refreshAllGit();
  const pollInterval = setInterval(refreshAllGit, GIT_POLL_INTERVAL_MS);

  async function close() {
    clearInterval(pollInterval);
    for (const timer of inactivityTimers.values()) clearTimeout(timer);
    for (const timer of gitDebounceTimers.values()) clearTimeout(timer);
    inactivityTimers.clear();
    gitDebounceTimers.clear();
    await watcher.close();
  }

  return { refreshAllGit, close };
}
