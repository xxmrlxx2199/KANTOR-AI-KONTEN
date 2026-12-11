import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { appendProjectLog, STUDIO_ROOT } from './projects.js';
import { getStudioStyleById } from './styles.js';

const WORKSPACE_ROOT = 'C:\\KANTOR AI';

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

const APPROVAL_REGEX =
  /(3\s*(opsi|alternatif)\s*konsep|pilih\s*konsep|menunggu\s*(persetujuan|pilihan|acc|review)|waiting\s*approval|konsep\s*a.*konsep\s*b)/i;

function formatTimeShort(iso) {
  const d = iso ? new Date(iso) : new Date();
  return d.toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function buildStudioPrompt(project, userPrompt, styleObj = null) {
  const parts = [
    `[Konteks Skill: video-motion-studio]`,
    `Baca dan ikuti ".agents/skills/video-motion-studio/SKILL.md" serta peranmu di "${project.skillAgentFile}".`,
    `Peran aktif: ${project.name} (${project.divisionName}) — ${project.role}.`,
    `Workspace produksi: "${STUDIO_ROOT}".`,
  ];
  if (styleObj) {
    parts.push(
      `[Gaya Visual 3D: ${styleObj.name}]`,
      `Baca dan ikuti panduan style di "${styleObj.docPath}" beserta referensi di "${path.join(styleObj.folderPath, 'refs')}".`
    );
  }
  const cleanUserPrompt = String(userPrompt || '').replace(/\r?\n+/g, ' ').trim();
  parts.push(`TUGAS WAJIB SEKARANG (kerjakan langsung, tulis file hasilnya ke disk, jangan hanya menyapa): ${cleanUserPrompt}`);
  return parts.join(' ');
}

/**
 * Create a command runner that executes studio prompts in C:\KANTOR AI
 * with video-motion-studio skill context and streams logs over WebSocket.
 * @param {Map<string, object>} projectStore
 * @param {(payload: object) => void} broadcast
 */
export function createCommandRunner(projectStore, broadcast) {
  const activeProcesses = new Map();

  function emitLog(project, runId, stream, text) {
    const timestamp = new Date().toISOString();
    const entry = {
      runId,
      stream,
      text,
      timestamp,
    };
    appendProjectLog(project, entry);

    broadcast({
      type: 'command:log',
      projectId: project.id,
      ...entry,
    });

    broadcast({
      type: 'agent_log',
      agentId: project.id,
      log: {
        id: `${runId}-${project.recentLogs.length}`,
        timestamp: formatTimeShort(timestamp),
        level: stream === 'stderr' ? 'error' : stream === 'system' ? 'info' : 'success',
        message: text,
      },
    });
  }

  function finishRun(project, runId, exitCode, errorMessage = null, outputTail = '') {
    const active = activeProcesses.get(project.id);
    const startedAt = active?.startedAt ?? Date.now();
    const agentKey = project.activeRun?.agentKey ?? null;
    const promptText = project.activeRun?.prompt ?? '';
    activeProcesses.delete(project.id);

    const needsApproval =
      !errorMessage &&
      (!exitCode || exitCode === 0) &&
      (APPROVAL_REGEX.test(outputTail) || APPROVAL_REGEX.test(promptText));

    project.activeRun = null;
    project.lastRunExitCode = exitCode ?? 0;
    project.lastRunError = errorMessage;
    project.lastActivityAt = new Date().toISOString();

    if (errorMessage) {
      project.status = 'idle';
      project.speechBubble = undefined;
      project.statusReason = `Gagal: ${errorMessage}`;
    } else if (exitCode && exitCode !== 0) {
      project.status = 'idle';
      project.speechBubble = undefined;
      project.statusReason = `Gagal (kode ${exitCode})`;
    } else if (needsApproval) {
      project.status = 'waiting_approval';
      project.speechBubble = 'Pilih Konsep / ACC!';
      project.statusReason = 'Menunggu pilihan konsep atau persetujuan user';
    } else {
      project.status = 'done';
      project.speechBubble = 'Selesai!';
      project.statusReason = 'Selesai · Siap direview';
    }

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
      speechBubble: project.speechBubble,
      lastActivityAt: project.lastActivityAt,
    });

    broadcast({
      type: 'agent_update',
      agentId: project.id,
      status: project.status,
      statusText: project.statusReason,
      speechBubble: project.speechBubble,
    });
  }

  /**
   * Start a command for a studio crew desk.
   * @param {string} projectId
   * @param {string} prompt
   * @param {string|null} [agentKey]
   * @param {string|null} [styleId]
   */
  function runCommand(projectId, prompt, agentKey = null, styleId = null) {
    const project = projectStore.get(projectId);
    if (!project) {
      return { ok: false, statusCode: 404, error: `Unknown crew desk: ${projectId}` };
    }
    if (!project.exists) {
      fs.mkdirSync(project.path, { recursive: true });
      project.exists = fs.existsSync(project.path);
    }
    if (activeProcesses.has(projectId)) {
      return {
        ok: false,
        statusCode: 409,
        error: `Kru ${project.name} sedang mengerjakan tugas lain`,
      };
    }

    const isShellCmd = prompt.startsWith('!');
    const shellCommand = isShellCmd ? prompt.slice(1).trim() : null;
    if (isShellCmd && !shellCommand) {
      return { ok: false, statusCode: 400, error: 'Perintah setelah ! tidak boleh kosong' };
    }

    const runId = crypto.randomUUID();
    const startedAtIso = new Date().toISOString();
    const cliBin = isShellCmd ? 'shell' : resolveAgyBinary();
    const styleObj = isShellCmd ? null : getStudioStyleById(styleId);
    const fullPrompt = isShellCmd ? prompt : buildStudioPrompt(project, prompt, styleObj);

    const args = ['--add-dir', WORKSPACE_ROOT, '--add-dir', STUDIO_ROOT];
    if (styleObj) {
      args.push('--add-dir', styleObj.folderPath);
    }
    if (process.env.AGY_HEADLESS_PERMS !== 'manual') {
      args.push('--dangerously-skip-permissions');
    }
    args.push('--print', fullPrompt);

    project.activeRun = {
      runId,
      prompt,
      agentKey: agentKey || project.id,
      startedAt: startedAtIso,
      command: cliBin,
    };
    project.status = 'working';
    project.speechBubble = undefined;
    project.statusReason = `Mengerjakan: ${prompt.slice(0, 80)}`;
    project.lastActivityAt = startedAtIso;

    broadcast({
      type: 'command:start',
      projectId: project.id,
      agentKey: project.activeRun.agentKey,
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

    broadcast({
      type: 'agent_update',
      agentId: project.id,
      status: project.status,
      statusText: project.statusReason,
    });

    emitLog(
      project,
      runId,
      'system',
      isShellCmd
        ? `Menjalankan shell studio: ${shellCommand}`
        : `Menjalankan ${project.name} dengan skill video-motion-studio...`
    );

    const isWin = process.platform === 'win32';
    const workDir = fs.existsSync(WORKSPACE_ROOT) ? WORKSPACE_ROOT : project.path;
    let child;
    if (isShellCmd) {
      child = spawn(shellCommand, {
        cwd: fs.existsSync(project.path) ? project.path : workDir,
        shell: true,
        windowsHide: true,
        env: process.env,
      });
    } else if (isWin && !cliBin.toLowerCase().endsWith('.exe')) {
      const spawnArgs = args.map((arg) => `"${String(arg).replace(/"/g, '\\"')}"`);
      const spawnTarget = cliBin.includes(' ') ? `"${cliBin}"` : cliBin;
      child = spawn(spawnTarget, spawnArgs, {
        cwd: workDir,
        shell: true,
        windowsHide: true,
        env: process.env,
      });
    } else {
      child = spawn(cliBin, args, {
        cwd: workDir,
        shell: false,
        windowsHide: true,
        env: process.env,
      });
    }

    activeProcesses.set(projectId, { child, runId, startedAt: Date.now() });
    let outputTail = '';

    const streamLines = (streamName, readable) => {
      let buffer = '';
      readable.on('data', (chunk) => {
        const str = chunk.toString();
        outputTail = (outputTail + str).slice(-2000);
        buffer += str;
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
      emitLog(project, runId, 'stderr', `Gagal menjalankan "${cliBin}": ${err.message}`);
      finishRun(project, runId, 1, err.message, outputTail);
    });

    child.on('close', (code) => {
      if (finalized) return;
      finalized = true;
      const exitCode = code ?? 0;
      if (exitCode !== 0) {
        emitLog(project, runId, 'stderr', `Proses keluar dengan kode ${exitCode}`);
      }
      finishRun(project, runId, exitCode, null, outputTail);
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
      return { ok: false, statusCode: 404, error: `Tidak ada proses aktif untuk ${projectId}` };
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
