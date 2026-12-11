import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { appendProjectLog } from './projects.js';

function resolveAgyBinary() {
  if (process.env.AGY_CMD) return process.env.AGY_CMD;
  if (process.platform !== 'win32') return 'agy';

  const localApp = process.env.LOCALAPPDATA || '';
  const appData = process.env.APPDATA || '';
  const userProf = process.env.USERPROFILE || '';
  const candidates = [
    path.join(localApp, 'agy', 'bin', 'agy.exe'),
    path.join(appData, 'npm', 'agy.cmd'),
    path.join(appData, 'npm', 'agy.exe'),
    path.join(localApp, 'Programs', 'Antigravity', 'bin', 'agy.cmd'),
    path.join(localApp, 'Programs', 'Antigravity', 'resources', 'app', 'bin', 'agy.cmd'),
    path.join(localApp, 'Programs', 'antigravity', 'agy.exe'),
    path.join(userProf, '.antigravity', 'bin', 'agy.exe'),
    path.join(userProf, '.local', 'bin', 'agy.exe'),
  ];
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return 'agy';
}

const READ_PROMPT_REGEX =
  /\b(audit|review|read|baca|cek|check|inspect|research|cari|jelaskan|explain|status|list)\b/i;

/**
 * Infer whether a prompt is primarily reading/auditing or coding/editing.
 * @param {string} prompt
 * @returns {'reading'|'coding'}
 */
function inferCommandStatus(prompt) {
  return READ_PROMPT_REGEX.test(prompt) ? 'reading' : 'coding';
}

/**
 * Create a command runner that executes prompts in project directories
 * and streams stdout/stderr logs over WebSocket.
 * @param {Map<string, object>} projectStore
 * @param {(payload: object) => void} broadcast
 */
export function createCommandRunner(projectStore, broadcast) {
  const activeProcesses = new Map();

  function emitLog(project, runId, stream, text) {
    const entry = {
      runId,
      stream,
      text,
      timestamp: new Date().toISOString(),
    };
    appendProjectLog(project, entry);
    broadcast({
      type: 'command:log',
      projectId: project.id,
      ...entry,
    });
  }

  function finishRun(project, runId, exitCode, errorMessage = null) {
    const active = activeProcesses.get(project.id);
    const startedAt = active?.startedAt ?? Date.now();
    const agentKey = project.activeRun?.agentKey ?? null;
    activeProcesses.delete(project.id);

    project.activeRun = null;
    project.status = 'idle';
    project.lastRunExitCode = exitCode ?? 0;
    project.lastRunError = errorMessage;
    project.statusReason = errorMessage
      ? `Gagal: ${errorMessage}`
      : (exitCode && exitCode !== 0)
        ? `Gagal (kode ${exitCode})`
        : 'Selesai · Aman';
    project.lastActivityAt = new Date().toISOString();

    broadcast({
      type: 'command:end',
      projectId: project.id,
      agentKey,
      runId,
      exitCode,
      error: errorMessage,
      durationMs: Date.now() - startedAt,
      timestamp: project.lastActivityAt,
    });

    broadcast({
      type: 'project:status',
      projectId: project.id,
      status: project.status,
      statusReason: project.statusReason,
      lastActivityAt: project.lastActivityAt,
    });
  }

  /**
   * Start a command for a project.
   * @param {string} projectId
   * @param {string} prompt
   * @param {string|null} [agentKey]
   */
  function runCommand(projectId, prompt, agentKey = null) {
    const project = projectStore.get(projectId);
    if (!project) {
      return { ok: false, statusCode: 404, error: `Unknown projectId: ${projectId}` };
    }
    if (!project.exists) {
      return {
        ok: false,
        statusCode: 400,
        error: `Project directory does not exist: ${project.path}`,
      };
    }
    if (activeProcesses.has(projectId)) {
      return {
        ok: false,
        statusCode: 409,
        error: `A command is already running for project: ${projectId}`,
      };
    }

    const isShellCmd = prompt.startsWith('!');
    const shellCommand = isShellCmd ? prompt.slice(1).trim() : null;
    if (isShellCmd && !shellCommand) {
      return { ok: false, statusCode: 400, error: 'Perintah setelah ! tidak boleh kosong' };
    }

    const runId = crypto.randomUUID();
    const startedAtIso = new Date().toISOString();
    const activeStatus = inferCommandStatus(prompt);
    const cliBin = isShellCmd ? 'shell' : resolveAgyBinary();
    const isReadOnly = activeStatus === 'reading';
    const args = ['--add-dir', project.path];
    if (isReadOnly) {
      args.push('--sandbox', '--dangerously-skip-permissions');
    } else if (process.env.AGY_HEADLESS_PERMS !== 'manual') {
      args.push('--dangerously-skip-permissions');
    }
    args.push('--print', prompt);

    project.activeRun = {
      runId,
      prompt,
      agentKey,
      startedAt: startedAtIso,
      command: cliBin,
    };
    project.status = activeStatus;
    project.statusReason = `Running: ${prompt.slice(0, 80)}`;
    project.lastActivityAt = startedAtIso;

    broadcast({
      type: 'command:start',
      projectId: project.id,
      agentKey,
      runId,
      prompt,
      command: cliBin,
      timestamp: startedAtIso,
    });

    broadcast({
      type: 'project:status',
      projectId: project.id,
      status: project.status,
      statusReason: project.statusReason,
      lastActivityAt: project.lastActivityAt,
    });

    emitLog(
      project,
      runId,
      'system',
      isShellCmd
        ? `Menjalankan shell: ${shellCommand}`
        : `Menjalankan: ${cliBin} --print (${isReadOnly ? 'read-only sandbox' : 'workspace edit'})`
    );

    const isWin = process.platform === 'win32';
    let child;
    if (isShellCmd) {
      child = spawn(shellCommand, {
        cwd: project.path,
        shell: true,
        windowsHide: true,
        env: process.env,
      });
    } else {
      const spawnArgs = isWin
        ? args.map((arg) => `"${String(arg).replace(/"/g, '\\"')}"`)
        : args;

      const spawnTarget = isWin && cliBin.includes(' ') ? `"${cliBin}"` : cliBin;

      child = spawn(spawnTarget, spawnArgs, {
        cwd: project.path,
        shell: isWin,
        windowsHide: true,
        env: process.env,
      });
    }

    activeProcesses.set(projectId, { child, runId, startedAt: Date.now() });

    const streamLines = (streamName, readable) => {
      let buffer = '';
      readable.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          if (line.length > 0) emitLog(project, runId, streamName, line);
        }
      });
      readable.on('end', () => {
        if (buffer.length > 0) emitLog(project, runId, streamName, buffer);
      });
    };

    if (child.stdout) streamLines('stdout', child.stdout);
    if (child.stderr) streamLines('stderr', child.stderr);

    let finalized = false;
    child.on('error', (err) => {
      if (finalized) return;
      finalized = true;
      emitLog(
        project,
        runId,
        'stderr',
        `Failed to spawn "${cliBin}": ${err.message}`
      );
      finishRun(project, runId, 1, err.message);
    });

    child.on('close', (code) => {
      if (finalized) return;
      finalized = true;
      const exitCode = code ?? 0;
      if (exitCode !== 0) {
        emitLog(project, runId, 'stderr', `Proses keluar dengan kode ${exitCode}`);
      }
      finishRun(project, runId, exitCode);
    });

    return {
      ok: true,
      statusCode: 202,
      runId,
      projectId: project.id,
      status: project.status,
      command: cliBin,
    };
  }

  function stopCommand(projectId) {
    const active = activeProcesses.get(projectId);
    if (!active) {
      return { ok: false, statusCode: 404, error: `No active command for ${projectId}` };
    }
    active.child.kill();
    return { ok: true, statusCode: 200, projectId, runId: active.runId };
  }

  function stopAll() {
    for (const active of activeProcesses.values()) {
      try {
        active.child.kill();
      } catch {
        // Ignore already exited processes
      }
    }
    activeProcesses.clear();
  }

  return { runCommand, stopCommand, stopAll };
}
