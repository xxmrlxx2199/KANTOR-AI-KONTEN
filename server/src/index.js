import http from 'node:http';
import express from 'express';
import cors from 'cors';
import { WebSocketServer, WebSocket } from 'ws';
import { createProjectStore, serializeProjects } from './projects.js';
import { startWatchers } from './watcher.js';
import { createCommandRunner } from './runner.js';

const PORT = Number(process.env.PORT) || 4100;

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const projectStore = createProjectStore();

function broadcast(payload) {
  const message = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

const watcher = startWatchers(projectStore, broadcast);
const runner = createCommandRunner(projectStore, broadcast);

wss.on('connection', (ws) => {
  ws.send(
    JSON.stringify({
      type: 'init',
      projects: serializeProjects(projectStore),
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
            timestamp: new Date().toISOString(),
          })
        );
      }
    } catch {
      // Ignore malformed client messages
    }
  });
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

app.post('/api/command', (req, res) => {
  const { projectId, prompt } = req.body ?? {};

  if (typeof projectId !== 'string' || !projectId.trim()) {
    return res.status(400).json({ ok: false, error: 'projectId is required' });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ ok: false, error: 'prompt is required' });
  }

  const result = runner.runCommand(projectId.trim(), prompt.trim());
  return res.status(result.statusCode).json(result);
});

app.post('/api/projects/:projectId/stop', (req, res) => {
  const result = runner.stopCommand(req.params.projectId);
  return res.status(result.statusCode).json(result);
});

server.listen(PORT, () => {
  console.log(`[kantor-ai-server] HTTP + WebSocket listening on http://localhost:${PORT}`);
  for (const project of projectStore.values()) {
    const state = project.exists ? 'watching' : 'missing';
    console.log(`  - ${project.id} (${project.path}) [${state}]`);
  }
});

async function shutdown(signal) {
  console.log(`\n[kantor-ai-server] Received ${signal}, shutting down...`);
  runner.stopAll();
  await watcher.close();
  wss.close();
  server.close(() => process.exit(0));
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
