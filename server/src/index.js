import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { createProjectStore, serializeFrontendAgents, serializeProjects, STUDIO_ROOT } from './projects.js';
import { startWatchers } from './watcher.js';
import { createCommandRunner } from './runner.js';
import { createAutopilot } from './autopilot.js';
import { createStudioPipeline } from './pipeline.js';
import { listStudioStyles } from './styles.js';
import { listDailyReports, readDailyReport } from './dailyReport.js';
import { buildOffice3dState, getOfficePageConfig } from './office3d.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OFFICE3D_DIR = path.resolve(__dirname, '../office3d');

const PORT = Number(process.env.PORT) || 4100;

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const projectStore = createProjectStore();

let autopilot = null;
let pipeline = null;

function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
  if (payload?.type === 'command:end') {
    if (autopilot) autopilot.onCommandFinished(payload);
    if (pipeline) pipeline.onCommandFinished(payload);
  }
}

const watcher = startWatchers(projectStore, broadcast);
const runner = createCommandRunner(projectStore, broadcast);
autopilot = createAutopilot(projectStore, runner, broadcast);
pipeline = createStudioPipeline(projectStore, runner, broadcast);

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'init',
      projects: serializeProjects(projectStore),
      agents: serializeFrontendAgents(projectStore),
      autopilot: autopilot.getState(),
      timestamp: new Date().toISOString(),
    })
  );

  ws.on('message', async (raw) => {
    try {
      const msg = JSON.parse(raw.toString());
      if (msg?.type === 'refresh') {
        await watcher.refreshAllGit();
        ws.send(
          JSON.stringify({
            type: 'init',
            projects: serializeProjects(projectStore),
            agents: serializeFrontendAgents(projectStore),
            timestamp: new Date().toISOString(),
          })
        );
      }
    } catch {
      // Ignore malformed client messages
    }
  });
});

app.get('/', (_req, res) => res.redirect('/kerja'));

app.use('/kerja/assets', express.static(path.join(OFFICE3D_DIR, 'assets')));
app.use('/studio/output', express.static(path.join(STUDIO_ROOT, 'output')));

app.get('/kerja', (_req, res) => {
  const page = fs.readFileSync(path.join(OFFICE3D_DIR, 'page.html'), 'utf8');
  const cfg = getOfficePageConfig();
  const safeJson = JSON.stringify(cfg).replace(/[<>&'\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`);
  const html = page
    .replaceAll('{{TITLE}}', cfg.title)
    .replace('{{CONFIG_SCRIPT}}', `<script>window.KANTOR = ${safeJson};</script>`);
  res.type('html').send(html);
});

app.get('/kerja/api/ping', (_req, res) => {
  res.json({ app: 'kantor-agent', project: 'kantor-ai', runtime: 'node' });
});

app.get('/kerja/api/state', (_req, res) => {
  res.set('Cache-Control', 'no-store').json(buildOffice3dState(projectStore));
});

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    port: PORT,
    uptimeSec: Math.round(process.uptime()),
    wsClients: wss.clients.size,
    projectsCount: projectStore.size,
  });
});

app.get('/api/projects', (_req, res) => {
  res.json({
    projects: serializeProjects(projectStore),
  });
});

app.get('/api/agents', (_req, res) => {
  res.json({
    agents: serializeFrontendAgents(projectStore),
  });
});

app.post('/api/agents/:agentId/command', (req, res) => {
  const { prompt, styleId } = req.body ?? {};
  const agentId = req.params.agentId?.trim();
  if (!agentId) {
    return res.status(400).json({ ok: false, error: 'agentId is required' });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ ok: false, error: 'prompt is required' });
  }
  const cleanStyle = typeof styleId === 'string' && styleId.trim() ? styleId.trim() : null;
  const result = runner.runCommand(agentId, prompt.trim(), agentId, cleanStyle);
  return res.status(result.statusCode).json(result);
});

app.post('/api/command', (req, res) => {
  const { projectId, prompt, agentKey, styleId } = req.body ?? {};

  if (typeof projectId !== 'string' || !projectId.trim()) {
    return res.status(400).json({ ok: false, error: 'projectId is required' });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ ok: false, error: 'prompt is required' });
  }

  const cleanAgentKey = typeof agentKey === 'string' && agentKey.trim() ? agentKey.trim() : null;
  const cleanStyle = typeof styleId === 'string' && styleId.trim() ? styleId.trim() : null;
  const result = runner.runCommand(projectId.trim(), prompt.trim(), cleanAgentKey, cleanStyle);
  return res.status(result.statusCode).json(result);
});

app.post('/api/projects/:projectId/stop', (req, res) => {
  const result = runner.stopCommand(req.params.projectId);
  return res.status(result.statusCode).json(result);
});

app.get('/api/autopilot', (_req, res) => {
  res.json({ ok: true, ...autopilot.getState() });
});

app.post('/api/autopilot/toggle', (req, res) => {
  const current = autopilot.getState().enabled;
  const next = typeof req.body?.enabled === 'boolean' ? req.body.enabled : !current;
  const state = autopilot.setEnabled(next);
  res.json({ ok: true, ...state });
});

app.post('/api/autopilot/run-now', (_req, res) => {
  if (!autopilot.getState().enabled) {
    autopilot.setEnabled(true);
  }
  const result = autopilot.triggerCycle(true);
  res.json({ ...result, ...autopilot.getState() });
});

app.get('/api/reports/daily', (_req, res) => {
  res.json({
    ok: true,
    meeting: autopilot.getState().meeting,
    reports: listDailyReports(),
  });
});

app.get('/api/reports/daily/:filename', (req, res) => {
  const result = readDailyReport(req.params.filename);
  res.status(result.statusCode).json(result);
});

app.post('/api/reports/daily/run', (_req, res) => {
  const report = autopilot.runDailyMeeting('Rapat Manual dari UI');
  res.json({ ok: true, filename: report.filename, date: report.date, filePath: report.filePath, content: report.content });
});

app.get('/api/studio/outputs', (_req, res) => {
  const outputDir = path.join(STUDIO_ROOT, 'output');
  if (!fs.existsSync(outputDir)) {
    return res.json({ ok: true, files: [] });
  }
  const files = fs
    .readdirSync(outputDir)
    .filter((f) => /\.(mp4|webm|mov)$/i.test(f))
    .map((name) => {
      const stat = fs.statSync(path.join(outputDir, name));
      return {
        name,
        url: `/studio/output/${encodeURIComponent(name)}`,
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return res.json({ ok: true, files });
});

app.get('/api/studio/pipeline', (_req, res) => {
  res.json({ ok: true, pipeline: pipeline.getState() });
});

app.get('/api/studio/styles', (_req, res) => {
  res.json({ ok: true, styles: listStudioStyles() });
});

app.post('/api/studio/pipeline/start', (req, res) => {
  const styleId = typeof req.body?.styleId === 'string' ? req.body.styleId.trim() : null;
  const result = pipeline.start(req.body?.brief, styleId);
  res.status(result.statusCode || 200).json(result);
});

app.post('/api/studio/pipeline/select-concept', (req, res) => {
  const result = pipeline.selectConcept(req.body?.choice);
  res.status(result.statusCode || 200).json(result);
});

server.listen(PORT, () => {
  console.log(`[kantor-ai-server] HTTP + WebSocket listening on http://localhost:${PORT}`);
  for (const project of projectStore.values()) {
    const state = project.exists ? 'watching' : 'missing';
    console.log(`  - ${project.id} (${project.path}) [${state}]`);
  }
  autopilot.start();
  console.log(`[kantor-ai-server] Autopilot ${autopilot.getState().enabled ? 'ENABLED' : 'DISABLED'}`);
});

async function shutdown(signal) {
  console.log(`\n[kantor-ai-server] Received ${signal}, shutting down...`);
  autopilot.stop();
  runner.stopAll();
  await watcher.close();
  wss.close();
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
