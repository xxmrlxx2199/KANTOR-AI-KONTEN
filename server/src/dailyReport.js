import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPORTS_DIR = path.resolve(__dirname, '../../reports');
const REPORT_FILE_REGEX = /^LAPORAN_HARIAN_\d{4}-\d{2}-\d{2}\.md$/;

export function formatLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatTime(iso) {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '–';
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatDuration(ms) {
  if (typeof ms !== 'number') return '–';
  const sec = Math.max(1, Math.round(ms / 1000));
  return sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}d` : `${sec}d`;
}

/**
 * Compile and write the daily meeting report from all projects & agents.
 * @param {Map<string, object>} projectStore
 * @param {object} autopilotState
 * @param {string} [triggerLabel]
 */
export function generateDailyReport(projectStore, autopilotState, triggerLabel = 'Rapat Harian 20:00') {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const now = new Date();
  const dateStr = formatLocalDate(now);
  const filename = `LAPORAN_HARIAN_${dateStr}.md`;
  const filePath = path.join(REPORTS_DIR, filename);

  const tasks = Array.isArray(autopilotState?.tasks) ? autopilotState.tasks : [];
  const tasksByProject = new Map();
  for (const t of tasks) {
    if (!tasksByProject.has(t.projectId)) tasksByProject.set(t.projectId, []);
    tasksByProject.get(t.projectId).push(t);
  }

  const lines = [
    `# 📋 Laporan Rapat Harian Kantor AI — ${dateStr}`,
    '',
    `- **Waktu Rapat:** ${now.toLocaleString('id-ID')} (${triggerLabel})`,
    `- **Status Autopilot:** ${autopilotState?.enabled ? 'ON' : 'OFF'}`,
    `- **Total Proyek Dipantau:** ${projectStore.size}`,
    `- **Total Agent:** ${tasks.length}`,
    '',
    '---',
    '',
  ];

  for (const project of projectStore.values()) {
    lines.push(`## 🏢 ${project.name} (\`${project.id}\`)`);
    lines.push(`- **Meja:** ${project.desk}`);
    lines.push(`- **Path:** \`${project.path}\``);
    if (project.git?.isRepo) {
      lines.push(
        `- **Git:** branch \`${project.git.branch || 'unknown'}\` · ${project.git.dirtyCount ?? 0} perubahan belum di-commit${project.git.lastCommit ? ` · commit terakhir: ${project.git.lastCommit}` : ''}`
      );
    } else {
      lines.push('- **Git:** bukan repo git');
    }
    lines.push('');

    const projectTasks = tasksByProject.get(project.id) || [];
    if (projectTasks.length > 0) {
      lines.push('### Daftar Agent & Hasil Kerja');
      for (const t of projectTasks) {
        const statusStr = project.activeRun?.agentKey === t.agentKey
          ? 'Sedang berjalan'
          : t.lastFinishedAt
            ? `${t.lastExitCode && t.lastExitCode !== 0 ? `Error (exit ${t.lastExitCode})` : 'Selesai OK'} pada ${formatTime(t.lastFinishedAt)} (${formatDuration(t.lastDurationMs)})`
            : 'Belum dijalankan hari ini';
        lines.push(`- **${t.title}** (\`${t.agentKey}\`)`);
        lines.push(`  - Jadwal: ${t.shift || `Tiap ${t.intervalMinutes} mnt`}`);
        lines.push(`  - Status terakhir: ${statusStr}`);
      }
      lines.push('');
    }

    const todayLogs = (project.recentLogs || []).filter((entry) => {
      if (!entry?.timestamp) return false;
      return formatLocalDate(new Date(entry.timestamp)) === dateStr;
    });
    const outputSnippets = todayLogs
      .filter((l) => l.stream === 'stdout' || l.stream === 'stderr')
      .slice(-8);

    if (outputSnippets.length > 0) {
      lines.push('### Catatan Output Terbaru Hari Ini');
      lines.push('```text');
      for (const entry of outputSnippets) {
        lines.push(`[${formatTime(entry.timestamp)}] (${entry.stream}) ${entry.text}`);
      }
      lines.push('```');
      lines.push('');
    } else {
      lines.push('_Belum ada output log agent hari ini._');
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  }

  const content = lines.join('\n');
  fs.writeFileSync(filePath, content, 'utf8');

  return {
    ok: true,
    date: dateStr,
    filename,
    filePath,
    generatedAt: now.toISOString(),
    content,
  };
}

export function listDailyReports() {
  if (!fs.existsSync(REPORTS_DIR)) return [];
  return fs
    .readdirSync(REPORTS_DIR)
    .filter((name) => REPORT_FILE_REGEX.test(name))
    .sort()
    .reverse()
    .map((filename) => {
      const full = path.join(REPORTS_DIR, filename);
      const stat = fs.statSync(full);
      return {
        filename,
        date: filename.replace('LAPORAN_HARIAN_', '').replace('.md', ''),
        sizeBytes: stat.size,
        updatedAt: stat.mtime.toISOString(),
      };
    });
}

export function readDailyReport(filename) {
  if (!REPORT_FILE_REGEX.test(filename)) {
    return { ok: false, statusCode: 400, error: 'Invalid report filename' };
  }
  const full = path.join(REPORTS_DIR, filename);
  if (!fs.existsSync(full)) {
    return { ok: false, statusCode: 404, error: 'Report not found' };
  }
  return {
    ok: true,
    statusCode: 200,
    filename,
    content: fs.readFileSync(full, 'utf8'),
  };
}
