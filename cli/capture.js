import os from 'os';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

/**
 * Capture system and project context
 */
export async function captureContext(options = {}) {
  const { minimal = false, project = false, cwd = process.cwd() } = options;

  const context = {
    timestamp: new Date().toISOString(),
    system: captureSystem(),
    runtime: captureRuntime(),
    git: captureGit(cwd),
  };

  if (!minimal) {
    context.network = captureNetwork();
    context.editors = captureEditors();
    context.shell = captureShell();
  }

  if (project || !minimal) {
    context.project = captureProject(cwd);
  }

  return context;
}

// ============================================
// HELPERS
// ============================================

function exec(cmd, options = {}) {
  try {
    return execSync(cmd, { 
      encoding: 'utf-8', 
      timeout: 5000,
      stdio: ['pipe', 'pipe', 'pipe'],
      ...options 
    }).trim();
  } catch {
    return null;
  }
}

function fileExists(filepath) {
  try {
    return fs.existsSync(filepath);
  } catch {
    return false;
  }
}

function readJsonFile(filepath) {
  try {
    return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
  } catch {
    return null;
  }
}

// ============================================
// SYSTEM INFO
// ============================================

function captureSystem() {
  const platform = os.platform();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  const system = {
    os: formatOS(platform, os.release()),
    arch: os.arch(),
    cpus: os.cpus().length,
    memory: {
      total: formatBytes(totalMem),
      used: formatBytes(usedMem),
      free: formatBytes(freeMem),
      percent: Math.round((usedMem / totalMem) * 100)
    },
    uptime: formatUptime(os.uptime())
  };

  // Disk space (cross-platform)
  const disk = getDiskSpace();
  if (disk) {
    system.disk = disk;
  }

  return system;
}

function formatOS(platform, release) {
  const names = {
    darwin: 'macOS',
    win32: 'Windows',
    linux: 'Linux',
    freebsd: 'FreeBSD'
  };

  const name = names[platform] || platform;
  
  // Try to get prettier version
  if (platform === 'darwin') {
    const version = exec('sw_vers -productVersion');
    if (version) return `macOS ${version}`;
  } else if (platform === 'win32') {
    // Windows version from release
    const versions = {
      '10.0': 'Windows 10/11',
      '6.3': 'Windows 8.1',
      '6.2': 'Windows 8',
      '6.1': 'Windows 7'
    };
    const major = release.split('.').slice(0, 2).join('.');
    return versions[major] || `Windows ${release}`;
  } else if (platform === 'linux') {
    // Try to get distro name
    const prettyName = exec('cat /etc/os-release 2>/dev/null | grep PRETTY_NAME | cut -d= -f2 | tr -d \'"\'');
    if (prettyName) return prettyName;
  }

  return `${name} ${release}`;
}

function formatBytes(bytes) {
  const gb = bytes / (1024 ** 3);
  return `${gb.toFixed(1)} GB`;
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  return `${hours}h`;
}

function getDiskSpace() {
  const platform = os.platform();
  
  try {
    if (platform === 'win32') {
      // Windows: use wmic
      const output = exec('wmic logicaldisk where "DeviceID=\'C:\'" get Size,FreeSpace /format:csv');
      if (output) {
        const lines = output.trim().split('\n');
        if (lines.length >= 2) {
          const [, free, total] = lines[1].split(',');
          const freeNum = parseInt(free);
          const totalNum = parseInt(total);
          const usedNum = totalNum - freeNum;
          return {
            total: formatBytes(totalNum),
            used: formatBytes(usedNum),
            free: formatBytes(freeNum),
            percent: Math.round((usedNum / totalNum) * 100)
          };
        }
      }
    } else {
      // Unix-like: use df
      const output = exec('df -k / | tail -1');
      if (output) {
        const parts = output.split(/\s+/);
        const total = parseInt(parts[1]) * 1024;
        const used = parseInt(parts[2]) * 1024;
        const free = parseInt(parts[3]) * 1024;
        return {
          total: formatBytes(total),
          used: formatBytes(used),
          free: formatBytes(free),
          percent: Math.round((used / total) * 100)
        };
      }
    }
  } catch {
    return null;
  }
  
  return null;
}

// ============================================
// RUNTIME INFO
// ============================================

function captureRuntime() {
  const runtime = {
    node: process.version
  };

  // Package managers
  const npm = exec('npm --version');
  if (npm) runtime.npm = npm;

  const yarn = exec('yarn --version');
  if (yarn) runtime.yarn = yarn;

  const pnpm = exec('pnpm --version');
  if (pnpm) runtime.pnpm = pnpm;

  const bun = exec('bun --version');
  if (bun) runtime.bun = bun;

  // Other runtimes
  const deno = exec('deno --version 2>/dev/null | head -1');
  if (deno) runtime.deno = deno.replace('deno ', '');

  const python = exec('python3 --version 2>/dev/null || python --version 2>/dev/null');
  if (python) runtime.python = python.replace('Python ', '');

  const go = exec('go version 2>/dev/null');
  if (go) {
    const match = go.match(/go(\d+\.\d+(\.\d+)?)/);
    if (match) runtime.go = match[1];
  }

  const rust = exec('rustc --version 2>/dev/null');
  if (rust) {
    const match = rust.match(/rustc (\d+\.\d+\.\d+)/);
    if (match) runtime.rust = match[1];
  }

  return runtime;
}

// ============================================
// GIT INFO
// ============================================

function captureGit(cwd) {
  // Check if in a git repo
  const isRepo = exec('git rev-parse --is-inside-work-tree', { cwd });
  if (isRepo !== 'true') {
    return { available: false };
  }

  const git = {
    available: true,
    branch: exec('git rev-parse --abbrev-ref HEAD', { cwd }),
    commit: exec('git rev-parse --short HEAD', { cwd }),
    dirty: false,
    changes: 0
  };

  // Check for uncommitted changes
  const status = exec('git status --porcelain', { cwd });
  if (status) {
    git.dirty = true;
    git.changes = status.split('\n').filter(Boolean).length;
  }

  // Remote URL (sanitized - no tokens)
  const remote = exec('git remote get-url origin 2>/dev/null', { cwd });
  if (remote) {
    git.remote = sanitizeRemoteUrl(remote);
  }

  // Last commit message
  const message = exec('git log -1 --pretty=%s', { cwd });
  if (message) {
    git.message = message.slice(0, 72);
  }

  // Ahead/behind
  const upstream = exec('git rev-list --left-right --count HEAD...@{upstream} 2>/dev/null', { cwd });
  if (upstream) {
    const [ahead, behind] = upstream.split('\t').map(Number);
    if (ahead > 0) git.ahead = ahead;
    if (behind > 0) git.behind = behind;
  }

  return git;
}

function sanitizeRemoteUrl(url) {
  // Remove any credentials from URL
  return url
    .replace(/https?:\/\/[^@]+@/, 'https://')
    .replace(/\.git$/, '');
}

// ============================================
// NETWORK INFO
// ============================================

function captureNetwork() {
  const network = {
    online: false
  };

  // Quick connectivity check
  const platform = os.platform();
  let pingCmd;
  
  if (platform === 'win32') {
    pingCmd = 'ping -n 1 -w 1000 8.8.8.8';
  } else {
    pingCmd = 'ping -c 1 -W 1 8.8.8.8';
  }

  const pingResult = exec(pingCmd);
  network.online = pingResult !== null;

  return network;
}

// ============================================
// EDITORS INFO
// ============================================

function captureEditors() {
  const editors = {};

  // VS Code
  const vscode = exec('code --version 2>/dev/null');
  if (vscode) {
    editors.vscode = vscode.split('\n')[0];
  }

  // Cursor
  const cursor = exec('cursor --version 2>/dev/null');
  if (cursor) {
    editors.cursor = cursor.split('\n')[0];
  }

  // Vim/Neovim
  const nvim = exec('nvim --version 2>/dev/null | head -1');
  if (nvim) {
    const match = nvim.match(/NVIM v?(\d+\.\d+\.\d+)/);
    if (match) editors.neovim = match[1];
  }

  const vim = exec('vim --version 2>/dev/null | head -1');
  if (vim) {
    const match = vim.match(/Vi IMproved (\d+\.\d+)/);
    if (match) editors.vim = match[1];
  }

  return Object.keys(editors).length > 0 ? editors : null;
}

// ============================================
// SHELL INFO
// ============================================

function captureShell() {
  const shell = process.env.SHELL || process.env.COMSPEC;
  if (!shell) return null;

  const result = {
    name: path.basename(shell)
  };

  // Get shell version
  if (result.name === 'zsh') {
    const version = exec('zsh --version');
    if (version) {
      const match = version.match(/zsh (\d+\.\d+(\.\d+)?)/);
      if (match) result.version = match[1];
    }
  } else if (result.name === 'bash') {
    const version = exec('bash --version | head -1');
    if (version) {
      const match = version.match(/version (\d+\.\d+(\.\d+)?)/);
      if (match) result.version = match[1];
    }
  } else if (result.name === 'fish') {
    const version = exec('fish --version');
    if (version) {
      const match = version.match(/fish, version (\d+\.\d+\.\d+)/);
      if (match) result.version = match[1];
    }
  }

  // Terminal
  const terminal = process.env.TERM_PROGRAM;
  if (terminal) {
    result.terminal = terminal;
  }

  return result;
}

// ============================================
// PROJECT INFO
// ============================================

function captureProject(cwd) {
  const project = {
    path: cwd
  };

  // Package.json analysis
  const pkgPath = path.join(cwd, 'package.json');
  const pkg = readJsonFile(pkgPath);
  
  if (pkg) {
    project.type = 'node';
    project.name = pkg.name;
    project.version = pkg.version;
    
    // Detect framework
    project.framework = detectFramework(pkg);
    
    // Dependencies count
    const deps = Object.keys(pkg.dependencies || {}).length;
    const devDeps = Object.keys(pkg.devDependencies || {}).length;
    project.dependencies = { prod: deps, dev: devDeps };

    // Scripts
    if (pkg.scripts) {
      project.scripts = Object.keys(pkg.scripts);
    }

    // Package manager (check lockfiles)
    if (fileExists(path.join(cwd, 'pnpm-lock.yaml'))) {
      project.packageManager = 'pnpm';
    } else if (fileExists(path.join(cwd, 'yarn.lock'))) {
      project.packageManager = 'yarn';
    } else if (fileExists(path.join(cwd, 'bun.lockb'))) {
      project.packageManager = 'bun';
    } else if (fileExists(path.join(cwd, 'package-lock.json'))) {
      project.packageManager = 'npm';
    }

    // Node version constraint
    if (pkg.engines?.node) {
      project.nodeRequired = pkg.engines.node;
    }

    // Security audit (npm audit)
    const auditResult = exec('npm audit --json 2>/dev/null', { cwd, timeout: 30000 });
    if (auditResult) {
      try {
        const audit = JSON.parse(auditResult);
        const vulns = audit.metadata?.vulnerabilities || {};
        project.security = {
          critical: vulns.critical || 0,
          high: vulns.high || 0,
          moderate: vulns.moderate || 0,
          low: vulns.low || 0,
          total: (vulns.critical || 0) + (vulns.high || 0) + (vulns.moderate || 0) + (vulns.low || 0)
        };
      } catch (e) {
        // Ignore parse errors
      }
    }

    // Outdated packages check
    const outdatedResult = exec('npm outdated --json 2>/dev/null', { cwd, timeout: 30000 });
    if (outdatedResult && outdatedResult.length > 2) {
      try {
        const outdated = JSON.parse(outdatedResult);
        const packages = Object.entries(outdated);
        const majorUpdates = packages.filter(([, info]) => {
          const current = info.current?.split('.')[0];
          const latest = info.latest?.split('.')[0];
          return current && latest && current !== latest;
        });
        project.outdated = {
          total: packages.length,
          major: majorUpdates.length
        };
      } catch (e) {
        // Ignore parse errors
      }
    }
  }

  // Python project
  const pyprojectPath = path.join(cwd, 'pyproject.toml');
  const requirementsPath = path.join(cwd, 'requirements.txt');
  if (fileExists(pyprojectPath) || fileExists(requirementsPath)) {
    project.type = project.type ? `${project.type}+python` : 'python';
  }

  // Go project
  const goModPath = path.join(cwd, 'go.mod');
  if (fileExists(goModPath)) {
    project.type = project.type ? `${project.type}+go` : 'go';
  }

  // Rust project
  const cargoPath = path.join(cwd, 'Cargo.toml');
  if (fileExists(cargoPath)) {
    project.type = project.type ? `${project.type}+rust` : 'rust';
  }

  return Object.keys(project).length > 1 ? project : null;
}

function detectFramework(pkg) {
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  
  // React ecosystem
  if (deps['next']) return 'Next.js';
  if (deps['gatsby']) return 'Gatsby';
  if (deps['remix']) return 'Remix';
  if (deps['react']) return 'React';
  
  // Vue ecosystem
  if (deps['nuxt']) return 'Nuxt';
  if (deps['vue']) return 'Vue';
  
  // Other frameworks
  if (deps['svelte']) return 'Svelte';
  if (deps['@angular/core']) return 'Angular';
  if (deps['express']) return 'Express';
  if (deps['fastify']) return 'Fastify';
  if (deps['hono']) return 'Hono';
  if (deps['astro']) return 'Astro';
  if (deps['vite']) return 'Vite';
  if (deps['electron']) return 'Electron';
  
  return null;
}


