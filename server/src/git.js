import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const GIT_TIMEOUT_MS = 4000;

/**
 * Run a git command safely inside a project directory.
 * @param {string} cwd
 * @param {string[]} args
 * @returns {Promise<string|null>}
 */
async function runGit(cwd, args) {
  try {
    const { stdout } = await execFileAsync('git', args, {
      cwd,
      timeout: GIT_TIMEOUT_MS,
      windowsHide: true,
    });
    return stdout.trimEnd();
  } catch {
    return null;
  }
}

/**
 * Inspect lightweight Git status for a project folder.
 * @param {string} projectPath
 * @returns {Promise<object>}
 */
export async function getGitStatus(projectPath) {
  const checkedAt = new Date().toISOString();
  const insideWorkTree = await runGit(projectPath, ['rev-parse', '--is-inside-work-tree']);

  if (insideWorkTree !== 'true') {
    return {
      isRepo: false,
      branch: null,
      dirtyCount: 0,
      changedFiles: [],
      lastCommit: null,
      checkedAt,
    };
  }

  const [branch, porcelain, lastCommit] = await Promise.all([
    runGit(projectPath, ['branch', '--show-current']),
    runGit(projectPath, ['status', '--porcelain']),
    runGit(projectPath, ['log', '-1', '--oneline']),
  ]);

  const lines = porcelain ? porcelain.split(/\r?\n/).filter(Boolean) : [];
  const changedFiles = lines.slice(0, 20).map((line) => ({
    code: line.slice(0, 2).trim() || '??',
    file: line.slice(3).trim(),
  }));

  return {
    isRepo: true,
    branch: branch || 'HEAD',
    dirtyCount: lines.length,
    changedFiles,
    lastCommit: lastCommit || null,
    checkedAt,
  };
}
