/**
 * Autonomous task scheduler & runner for all Kantor AI agents & projects.
 * Assigns tailored, job-desk-specific tasks and individual cadences to all 10 agents
 * across the 5 projects, running with bounded concurrency and at most 1 active agent
 * per project directory at a time to avoid file/git conflicts.
 */

import { formatLocalDate, generateDailyReport } from './dailyReport.js';

const TICK_INTERVAL_MS = 60 * 1000; // check due schedules every 1 minute
const DEFAULT_STARTUP_DELAY_MS = 4000;
const DEFAULT_MAX_CONCURRENT = 2;

export const AUTOPILOT_AGENT_TASKS = [
  // Ruang 1 · Web Command Center Humas (Zero-Quota Local Checks)
  {
    projectId: 'web-command-center',
    agentKey: 'ketua',
    intervalMinutes: 30,
    shift: '24/7 · Tiap 30 mnt (0 Kuota)',
    title: 'Web CC — Git & Syntax Check Scripts',
    prompt:
      '!git status -sb && node --check test_decoder.js && node --check test_resolve.js',
  },
  {
    projectId: 'web-command-center',
    agentKey: 'wcc-security',
    intervalMinutes: 60,
    shift: '24/7 · Tiap 60 mnt (0 Kuota)',
    title: 'Web CC — Scan Secret & Git Diff',
    prompt:
      '!powershell -NoProfile -Command "$hits = Select-String -Path \'*.js\' -Pattern \'AIza|sk-|ghp_|PRIVATE KEY\' -ErrorAction SilentlyContinue; Write-Host \'Secret hits:\' ($hits | Measure-Object).Count; git diff --stat"',
  },

  // Ruang 2 · Jarvis AI (Zero-Quota Local Checks)
  {
    projectId: 'jarvis-ai',
    agentKey: 'jarvis-core',
    intervalMinutes: 30,
    shift: '24/7 · Tiap 30 mnt (0 Kuota)',
    title: 'Jarvis AI — Git & Python Compile Check',
    prompt:
      '!git status -sb && python -m compileall -q core system utils',
  },
  {
    projectId: 'jarvis-ai',
    agentKey: 'jarvis-fitur',
    intervalMinutes: 45,
    shift: '24/7 · Tiap 45 mnt (0 Kuota)',
    title: 'Jarvis AI — Cek Syntax Plugins & Tools',
    prompt:
      '!python -m compileall -q plugins tools && powershell -NoProfile -Command "Write-Host \'Py files:\' (Get-ChildItem plugins,tools -Filter *.py -Recurse -ErrorAction SilentlyContinue).Count"',
  },
  {
    projectId: 'jarvis-ai',
    agentKey: 'jarvis-security',
    intervalMinutes: 60,
    shift: '24/7 · Tiap 60 mnt (0 Kuota)',
    title: 'Jarvis AI — Audit Config & Secret Scan',
    prompt:
      '!powershell -NoProfile -Command "$hits = Select-String -Path \'config\\*\',\'tools\\*.py\' -Pattern \'api_key|secret|password\' -ErrorAction SilentlyContinue; Write-Host \'Config/Tool pattern matches:\' ($hits | Measure-Object).Count"',
  },

  // Ruang 3 · Extension Repost Humas (Zero-Quota Local Checks)
  {
    projectId: 'extension-repost',
    agentKey: 'ext-core',
    intervalMinutes: 30,
    shift: '24/7 · Tiap 30 mnt (0 Kuota)',
    title: 'Extension — Syntax Check background.js',
    prompt:
      '!node --check background.js && powershell -NoProfile -Command "Write-Host \'Content/Popup files:\' (Get-ChildItem content,popup -File -Recurse -ErrorAction SilentlyContinue).Count"',
  },
  {
    projectId: 'extension-repost',
    agentKey: 'ext-publisher',
    intervalMinutes: 45,
    shift: '24/7 · Tiap 45 mnt (0 Kuota)',
    title: 'Extension — Validasi manifest.json & Versi',
    prompt:
      '!node -e "const m=JSON.parse(require(\'fs\').readFileSync(\'manifest.json\',\'utf8\')); console.log(\'MV:\',m.manifest_version,\'Name:\',m.name,\'Ver:\',m.version);"',
  },
  {
    projectId: 'extension-repost',
    agentKey: 'ext-security',
    intervalMinutes: 60,
    shift: '24/7 · Tiap 60 mnt (0 Kuota)',
    title: 'Extension — Audit Permissions MV3',
    prompt:
      '!node -e "const m=JSON.parse(require(\'fs\').readFileSync(\'manifest.json\',\'utf8\')); console.log(\'Perms:\',(m.permissions||[]).join(\', \')); console.log(\'HostPerms:\',(m.host_permissions||[]).join(\', \'));"',
  },

  // Ruang 4 · VR Project (Zero-Quota Local Checks)
  {
    projectId: 'vr-project',
    agentKey: 'vr-dev',
    intervalMinutes: 45,
    shift: '24/7 · Tiap 45 mnt (0 Kuota)',
    title: 'VR Project — Cek Bridge, Client & HUD',
    prompt:
      '!powershell -NoProfile -Command "Write-Host \'VR files:\' (Get-ChildItem bridge,client -File -Recurse -ErrorAction SilentlyContinue).Count; Write-Host \'HUD exists:\' (Test-Path hud-vr.html)"',
  },

  // Ruang 5 · Tools On Off Skill (Zero-Quota Local Checks)
  {
    projectId: 'tools-on-off-skill',
    agentKey: 'tools-skill',
    intervalMinutes: 45,
    shift: '24/7 · Tiap 45 mnt (0 Kuota)',
    title: 'Tools — Syntax & Validasi presets.json',
    prompt:
      '!node --check server.js && node --check skill.js && node -e "const p=JSON.parse(require(\'fs\').readFileSync(\'presets.json\',\'utf8\')); console.log(\'Presets OK:\', Object.keys(p).length);"',
  },
];

/**
 * Create the Autopilot controller.
 * @param {Map<string, object>} projectStore
 * @param {object} runner
 * @param {(payload: object) => void} broadcast
 */
export function createAutopilot(projectStore, runner, broadcast) {
  const maxConcurrent = Number(process.env.KANTOR_AUTOPILOT_CONCURRENCY) || DEFAULT_MAX_CONCURRENT;
  let enabled = process.env.KANTOR_AUTOPILOT !== '0';
  let timer = null;
  let startupTimer = null;
  /** @type {Array<typeof AUTOPILOT_AGENT_TASKS[number]>} */
  let queue = [];
  let isDraining = false;
  let lastCycleAt = null;
  let lastMeetingDate = null;
  let lastMeetingReport = null;

  /** @type {Map<string, {lastStartedAt: string|null, lastFinishedAt: string|null, lastDurationMs: number|null, lastExitCode: number|null, nextRunAt: string|null}>} */
  const agentStats = new Map();
  for (const task of AUTOPILOT_AGENT_TASKS) {
    agentStats.set(`${task.projectId}::${task.agentKey}`, {
      lastStartedAt: null,
      lastFinishedAt: null,
      lastDurationMs: null,
      lastExitCode: null,
      nextRunAt: null,
    });
  }

  function taskKey(projectId, agentKey) {
    return `${projectId}::${agentKey}`;
  }

  function getNextMeetingIso() {
    const now = new Date();
    const target = new Date(now);
    target.setHours(20, 0, 0, 0);
    if (now >= target || lastMeetingDate === formatLocalDate(now)) {
      target.setDate(target.getDate() + 1);
    }
    return target.toISOString();
  }

  function getState() {
    return {
      enabled,
      maxConcurrent,
      queuedCount: queue.length,
      queuedAgents: queue.map((item) => taskKey(item.projectId, item.agentKey)),
      lastCycleAt,
      meeting: {
        schedule: 'Setiap hari pukul 20:00',
        lastMeetingDate,
        lastReportFile: lastMeetingReport?.filename ?? null,
        nextMeetingAt: getNextMeetingIso(),
      },
      tasks: AUTOPILOT_AGENT_TASKS.map((t) => {
        const st = agentStats.get(taskKey(t.projectId, t.agentKey));
        return {
          projectId: t.projectId,
          agentKey: t.agentKey,
          title: t.title,
          shift: t.shift,
          intervalMinutes: t.intervalMinutes,
          lastStartedAt: st?.lastStartedAt ?? null,
          lastFinishedAt: st?.lastFinishedAt ?? null,
          lastDurationMs: st?.lastDurationMs ?? null,
          lastExitCode: st?.lastExitCode ?? null,
          nextRunAt: st?.nextRunAt ?? null,
        };
      }),
    };
  }

  function emitState() {
    broadcast({ type: 'autopilot:state', ...getState() });
  }

  function activeProjectRunCount() {
    let count = 0;
    for (const p of projectStore.values()) {
      if (p.activeRun) count += 1;
    }
    return count;
  }

  function drainQueue() {
    if (!enabled || isDraining || queue.length === 0) return;
    isDraining = true;
    try {
      const deferred = [];
      while (queue.length > 0 && activeProjectRunCount() < maxConcurrent) {
        const task = queue.shift();
        const project = projectStore.get(task.projectId);
        if (!project || !project.exists) continue;

        if (project.activeRun) {
          deferred.push(task);
          continue;
        }

        const key = taskKey(task.projectId, task.agentKey);
        const st = agentStats.get(key);
        if (st) {
          st.lastStartedAt = new Date().toISOString();
          st.nextRunAt = null;
        }
        runner.runCommand(task.projectId, task.prompt, task.agentKey);
      }
      if (deferred.length > 0) {
        queue = [...deferred, ...queue];
      }
      emitState();
    } finally {
      isDraining = false;
    }
  }

  function enqueueTask(task) {
    const project = projectStore.get(task.projectId);
    if (!project || !project.exists) return false;
    const alreadyActive = project.activeRun?.agentKey === task.agentKey;
    const alreadyQueued = queue.some(
      (q) => q.projectId === task.projectId && q.agentKey === task.agentKey
    );
    if (alreadyActive || alreadyQueued) return false;
    queue.push(task);
    return true;
  }

  /**
   * Queue all eligible agent tasks immediately (e.g. startup or "Auto Semua").
   */
  function triggerCycle(force = false) {
    if (!enabled && !force) return { ok: false, reason: 'Autopilot is disabled' };

    const added = [];
    for (const task of AUTOPILOT_AGENT_TASKS) {
      if (enqueueTask(task)) {
        added.push(taskKey(task.projectId, task.agentKey));
      }
    }

    lastCycleAt = new Date().toISOString();
    emitState();
    drainQueue();
    return { ok: true, queued: added };
  }

  function runDailyMeeting(triggerLabel = 'Rapat Harian 20:00') {
    const state = getState();
    const report = generateDailyReport(projectStore, state, triggerLabel);
    lastMeetingDate = report.date;
    lastMeetingReport = { filename: report.filename, generatedAt: report.generatedAt };
    broadcast({
      type: 'report:created',
      filename: report.filename,
      date: report.date,
      generatedAt: report.generatedAt,
    });
    emitState();
    return report;
  }

  /**
   * Enqueue only agents whose individual interval has elapsed,
   * and trigger the daily 20:00 meeting report once per day.
   */
  function checkDueTasks() {
    const nowDate = new Date();
    const todayStr = formatLocalDate(nowDate);
    if (nowDate.getHours() === 20 && nowDate.getMinutes() < 5 && lastMeetingDate !== todayStr) {
      runDailyMeeting('Rapat Otomatis 20:00');
    }

    if (!enabled) return;
    const now = nowDate.getTime();
    let anyAdded = false;
    for (const task of AUTOPILOT_AGENT_TASKS) {
      const st = agentStats.get(taskKey(task.projectId, task.agentKey));
      if (!st?.nextRunAt) continue;
      if (now >= Date.parse(st.nextRunAt)) {
        if (enqueueTask(task)) anyAdded = true;
      }
    }
    if (anyAdded) {
      lastCycleAt = new Date().toISOString();
      emitState();
      drainQueue();
    }
  }

  function scheduleLoop() {
    if (timer) clearInterval(timer);
    if (!enabled) return;
    timer = setInterval(checkDueTasks, TICK_INTERVAL_MS);
  }

  function setEnabled(nextEnabled) {
    enabled = Boolean(nextEnabled);
    if (!enabled) {
      queue = [];
      if (startupTimer) {
        clearTimeout(startupTimer);
        startupTimer = null;
      }
    }
    scheduleLoop();
    emitState();
    if (enabled) {
      drainQueue();
    }
    return getState();
  }

  function onCommandFinished(payload) {
    const projectId = payload?.projectId;
    const agentKey = payload?.agentKey;
    if (projectId && agentKey) {
      const key = taskKey(projectId, agentKey);
      const st = agentStats.get(key);
      const task = AUTOPILOT_AGENT_TASKS.find(
        (t) => t.projectId === projectId && t.agentKey === agentKey
      );
      if (st && task) {
        const finishedMs = Date.now();
        st.lastFinishedAt = payload.timestamp || new Date(finishedMs).toISOString();
        st.lastDurationMs = typeof payload.durationMs === 'number' ? payload.durationMs : null;
        st.lastExitCode = typeof payload.exitCode === 'number' ? payload.exitCode : 0;
        st.nextRunAt = new Date(finishedMs + task.intervalMinutes * 60 * 1000).toISOString();
      }
    }
    emitState();
    if (enabled && queue.length > 0) {
      setTimeout(drainQueue, 500);
    }
  }

  function start() {
    scheduleLoop();
    if (enabled) {
      startupTimer = setTimeout(() => {
        startupTimer = null;
        triggerCycle(false);
      }, DEFAULT_STARTUP_DELAY_MS);
    }
    emitState();
  }

  function stop() {
    if (timer) clearInterval(timer);
    if (startupTimer) clearTimeout(startupTimer);
    timer = null;
    startupTimer = null;
    queue = [];
  }

  return {
    start,
    stop,
    getState,
    setEnabled,
    triggerCycle,
    runDailyMeeting,
    onCommandFinished,
  };
}
