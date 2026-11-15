import path from 'node:path';
import chokidar from 'chokidar';
import { getGitStatus } from './git.js';

const INACTIVITY_RESET_MS = 8000;
const GIT_DEBOUNCE_MS = 900;
const GIT_POLL_INTERVAL_MS = 20000;

const IGNORED_PATTERNS = [
  /(^|[\\/])node_modules([\\/]|$)/,
  /(^|[\\/])\.git[\\/](objects|logs|hooks|refs)([\\/]|$)/,
  /(^|[\\/])(dist|build|\.next|\.cache|\.venv|__pycache__)([\\/]|$)/,
  /\.tmp$/i,
];

/**
 * Start lightweight file & git watchers for all existing target projects.
 * @param {Map<string, object>} projectStore
 * @param {(payload: object) => void} broadcast
 * @returns {{ refreshAllGit: () => Promise<void>, close: () => Promise<void> }}
 */
export function startWatchers(projectStore, broadcast) {
  const watchers = [];
  const inactivityTimers = new Map();
  const gitDebounceTimers = new Map();

  function clearInactivityTimer(projectId) {
    const existing = inactivityTimers.get(projectId);
    if (existing) {
      clearTimeout(existing);
      inactivityTimers.delete(projectId);
    }
  }

  function scheduleIdleReset(project) {
    clearInactivityTimer(project.id);
    const timer = setTimeout(() => {
      inactivityTimers.delete(project.id);
      if (project.activeRun) return;
      if (project.status !== 'idle') {
        project.status = 'idle';
        project.statusReason = 'Idle';
        broadcast({
          type: 'project:status',
          projectId: project.id,
          status: project.status,
          statusReason: project.statusReason,
          lastActivityAt: project.lastActivityAt,
        });
      }
    }, INACTIVITY_RESET_MS);
    inactivityTimers.set(project.id, timer);
  }

  async function refreshProjectGit(project) {
    if (!project.exists) return;
    const git = await getGitStatus(project.path);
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

  function scheduleGitRefresh(project) {
    const existing = gitDebounceTimers.get(project.id);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(() => {
      gitDebounceTimers.delete(project.id);
      refreshProjectGit(project);
    }, GIT_DEBOUNCE_MS);
    gitDebounceTimers.set(project.id, timer);
  }

  function handleFileEvent(project, event, filePath) {
    const relativeFile = path.relative(project.path, filePath) || path.basename(filePath);
    const timestamp = new Date().toISOString();

    project.lastFileEvent = { event, file: relativeFile, timestamp };
    project.lastActivityAt = timestamp;

    if (!project.activeRun) {
      const isGitMetaOrDoc =
        relativeFile.startsWith('.git') || /\.(md|txt|log)$/i.test(relativeFile);
      project.status = isGitMetaOrDoc ? 'reading' : 'coding';
      project.statusReason = `${event}: ${relativeFile}`;

      broadcast({
        type: 'project:status',
        projectId: project.id,
        status: project.status,
        statusReason: project.statusReason,
        lastFileEvent: project.lastFileEvent,
        lastActivityAt: project.lastActivityAt,
      });

      scheduleIdleReset(project);
    }

    scheduleGitRefresh(project);
  }

  for (const project of projectStore.values()) {
    if (!project.exists) continue;

    const watcher = chokidar.watch(project.path, {
      ignored: IGNORED_PATTERNS,
      ignoreInitial: true,
      persistent: true,
      depth: 4,
      awaitWriteFinish: {
        stabilityThreshold: 250,
        pollInterval: 100,
      },
    });

    watcher
      .on('add', (filePath) => handleFileEvent(project, 'add', filePath))
      .on('change', (filePath) => handleFileEvent(project, 'change', filePath))
      .on('unlink', (filePath) => handleFileEvent(project, 'unlink', filePath))
      .on('error', (err) => {
        console.warn(`[watcher:${project.id}] ${err.message}`);
      });

    watchers.push(watcher);
  }

  async function refreshAllGit() {
    await Promise.all(
      Array.from(projectStore.values()).map((project) => refreshProjectGit(project))
    );
  }

  // Initial git check + lightweight periodic sync
  refreshAllGit();
  const pollInterval = setInterval(refreshAllGit, GIT_POLL_INTERVAL_MS);

  async function close() {
    clearInterval(pollInterval);
    for (const timer of inactivityTimers.values()) clearTimeout(timer);
    for (const timer of gitDebounceTimers.values()) clearTimeout(timer);
    inactivityTimers.clear();
    gitDebounceTimers.clear();
    await Promise.all(watchers.map((w) => w.close()));
  }

  return { refreshAllGit, close };
}
