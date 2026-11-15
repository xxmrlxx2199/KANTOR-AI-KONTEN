import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import { appendProjectLog } from './projects.js';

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
    activeProcesses.delete(project.id);

    project.activeRun = null;
    project.status = 'idle';
    project.statusReason = errorMessage
      ? `Command failed: ${errorMessage}`
      : `Finished (exit ${exitCode ?? 0})`;
    project.lastActivityAt = new Date().toISOString();

    broadcast({
      type: 'command:end',
      projectId: project.id,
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
   */
  function runCommand(projectId, prompt) {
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

    const runId = crypto.randomUUID();
    const startedAtIso = new Date().toISOString();
    const activeStatus = inferCommandStatus(prompt);
    const cliBin = process.env.AGY_CMD || 'agy';
    const quotedPrompt = `"${prompt.replace(/"/g, '\\"')}"`;

    project.activeRun = {
      runId,
      prompt,
      startedAt: startedAtIso,
      command: cliBin,
    };
    project.status = activeStatus;
    project.statusReason = `Running: ${prompt.slice(0, 80)}`;
    project.lastActivityAt = startedAtIso;

    broadcast({
      type: 'command:start',
      projectId: project.id,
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

    const child = spawn(`${cliBin} ${quotedPrompt}`, {
      cwd: project.path,
      shell: true,
      windowsHide: true,
      env: process.env,
    });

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
      finishRun(project, runId, code ?? 0);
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
