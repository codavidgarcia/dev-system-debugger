import os from 'os';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { runDiagnostics } from './diagnostics.js';

/**
 * Capture comprehensive system context for Augment feedback
 */
export async function captureSystemContext() {
  const system = captureSystemInfo();
  const performance = capturePerformanceMetrics();
  const vscode = captureVSCodeInfo();
  const augment = captureAugmentInfo();
  const git = captureGitInfo();
  const network = captureNetworkInfo();
  const processes = captureTopProcesses();

  // Calculate overall system health score (0-100) with enhanced suggestions
  const health = calculateSystemHealth(performance, system, network, processes);

  const context = {
    timestamp: new Date().toISOString(),
    sessionId: generateSessionId(),
    health,
    system,
    vscode,
    augment,
    git,
    environment: captureEnvironmentInfo(),
    performance,
    network,
    processes
  };

  // Run smart diagnostics
  const diagnostics = runDiagnostics(context);
  context.diagnostics = diagnostics;

  return context;
}

function generateSessionId() {
  return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function safeExec(command, options = {}) {
  try {
    return execSync(command, { encoding: 'utf-8', ...options }).trim();
  } catch (error) {
    return null;
  }
}

function formatPlatformName(platform) {
  const platformMap = {
    'darwin': 'macOS',
    'win32': 'Windows',
    'linux': 'Linux'
  };
  return platformMap[platform] || platform;
}

function calculateSystemHealth(perf, sys, net, procs) {
  let score = 100;
  const issues = [];
  const recommendations = [];
  const detectedIssues = []; // NEW: Auto-detected problems

  // ============================================
  // PERFORMANCE CHECKS
  // ============================================

  // Memory Check
  const memUsage = parseFloat(perf.memory.usagePercent);
  if (memUsage > 95) {
    score -= 25;
    issues.push({ level: 'CRITICAL', message: 'Critical memory usage (>95%)' });
    recommendations.push({
      icon: '🧹',
      title: 'Free up memory immediately',
      priority: 'high',
      actions: [
        { label: 'Kill heavy processes', type: 'process-list' },
        { label: 'Clear system cache', command: 'sudo purge', type: 'command' }
      ]
    });
  } else if (memUsage > 85) {
    score -= 15;
    issues.push({ level: 'WARNING', message: 'High memory usage (>85%)' });
    recommendations.push({
      icon: '⚠️',
      title: 'Memory running high',
      priority: 'medium',
      actions: [
        { label: 'Close unused apps', type: 'suggestion' },
        { label: 'Check memory hogs', type: 'process-list' }
      ]
    });
  }

  // Process-specific recommendations
  if (procs && procs.memory && procs.memory.length > 0) {
    const heavyApps = procs.memory.filter(p => parseFloat(p.mem) > 5.0);
    if (heavyApps.length > 0) {
      const topApp = heavyApps[0];
      recommendations.push({
        icon: '🔥',
        title: `${topApp.name} using ${topApp.mem}% RAM`,
        priority: memUsage > 85 ? 'high' : 'medium',
        actions: [
          { label: `Kill ${topApp.name}`, command: `kill -9 ${topApp.pid}`, type: 'command', dangerous: true },
          { label: 'View all heavy processes', type: 'process-list' }
        ]
      });
    }
  }

  // CPU Check
  if (procs && procs.cpu && procs.cpu.length > 0) {
    const cpuHog = procs.cpu[0];
    if (parseFloat(cpuHog.cpu) > 80) {
      score -= 10;
      issues.push({ level: 'WARNING', message: `High CPU usage by ${cpuHog.name}` });
      recommendations.push({
        icon: '🔥',
        title: `${cpuHog.name} using ${cpuHog.cpu}% CPU`,
        priority: 'medium',
        actions: [
          { label: `Kill ${cpuHog.name}`, command: `kill -9 ${cpuHog.pid}`, type: 'command', dangerous: true }
        ]
      });
    }
  }

  // Uptime Check
  const uptimeHours = parseFloat(perf.uptime.hours);
  if (uptimeHours > 336) { // 2 weeks
    score -= 15;
    issues.push({ level: 'WARNING', message: 'System uptime > 14 days' });
    recommendations.push({
      icon: '🔄',
      title: 'Restart recommended',
      priority: 'medium',
      description: 'Long uptime can cause memory leaks and performance degradation',
      actions: [
        { label: 'Schedule restart', type: 'suggestion' },
        { label: 'Restart now', command: 'sudo shutdown -r now', type: 'command', dangerous: true }
      ]
    });
  } else if (uptimeHours > 168) { // 1 week
    score -= 8;
    issues.push({ level: 'INFO', message: 'System uptime > 7 days' });
    recommendations.push({
      icon: '💡',
      title: 'Consider restarting soon',
      priority: 'low',
      description: 'A restart can improve performance',
      actions: [
        { label: 'Restart later', type: 'suggestion' }
      ]
    });
  }

  // Disk Check
  if (perf.disk) {
    const diskUsage = parseInt(perf.disk.usagePercent);
    if (diskUsage > 95) {
      score -= 25;
      issues.push({ level: 'CRITICAL', message: 'Disk space critically low (<5%)' });
      recommendations.push({
        icon: '💾',
        title: 'Disk almost full',
        priority: 'high',
        actions: [
          { label: 'Clear npm cache', command: 'npm cache clean --force', type: 'command' },
          { label: 'Clear Homebrew cache', command: 'brew cleanup', type: 'command' },
          { label: 'Find large files', command: 'du -sh ~/* | sort -hr | head -10', type: 'command' }
        ]
      });
    } else if (diskUsage > 85) {
      score -= 12;
      issues.push({ level: 'WARNING', message: 'Disk space running low (<15%)' });
      recommendations.push({
        icon: '💾',
        title: 'Disk space low',
        priority: 'medium',
        actions: [
          { label: 'Clear npm cache', command: 'npm cache clean --force', type: 'command' },
          { label: 'Clear Homebrew cache', command: 'brew cleanup', type: 'command' }
        ]
      });
    }
  }

  // ============================================
  // NETWORK CHECKS
  // ============================================

  if (!net.internetConnected) {
    score -= 20;
    issues.push({ level: 'ERROR', message: 'No internet connection' });
    recommendations.push({
      icon: '🌐',
      title: 'Network disconnected',
      priority: 'high',
      actions: [
        { label: 'Check WiFi/Ethernet', type: 'suggestion' },
        { label: 'Flush DNS cache', command: 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder', type: 'command' },
        { label: 'Restart network', command: 'sudo ifconfig en0 down && sudo ifconfig en0 up', type: 'command', dangerous: true }
      ]
    });
  }

  // ============================================
  // AUTO-DETECTION: Common Dev Issues
  // ============================================

  // Check for multiple Node versions (common issue)
  const nodeVersion = safeExec('node --version');
  const nvmVersions = safeExec('ls ~/.nvm/versions/node 2>/dev/null | wc -l');
  if (nvmVersions && parseInt(nvmVersions) > 3) {
    detectedIssues.push({
      type: 'config',
      severity: 'low',
      title: `${nvmVersions.trim()} Node versions installed`,
      message: 'Multiple Node versions can cause confusion',
      suggestion: 'Consider cleaning up old versions',
      command: 'nvm list'
    });
  }

  // Check for node_modules bloat
  const nodeModulesSize = safeExec('du -sh ~/node_modules 2>/dev/null | cut -f1');
  if (nodeModulesSize && nodeModulesSize.includes('G')) {
    const sizeGB = parseFloat(nodeModulesSize);
    if (sizeGB > 5) {
      detectedIssues.push({
        type: 'disk',
        severity: 'medium',
        title: `node_modules is ${nodeModulesSize}`,
        message: 'Large node_modules folder detected',
        suggestion: 'Clean up old project dependencies',
        command: 'find ~ -name "node_modules" -type d -prune -exec du -sh {} \\; | sort -hr | head -10'
      });
    }
  }

  // Check for Git issues
  const gitStatus = safeExec('git status --porcelain 2>/dev/null');
  if (gitStatus && gitStatus.split('\n').length > 50) {
    detectedIssues.push({
      type: 'git',
      severity: 'low',
      title: `${gitStatus.split('\n').length} uncommitted changes`,
      message: 'Large number of uncommitted files',
      suggestion: 'Consider committing or stashing changes',
      command: 'git status'
    });
  }

  // Check for outdated global npm packages
  const outdatedGlobal = safeExec('npm outdated -g --json 2>/dev/null');
  if (outdatedGlobal && outdatedGlobal.length > 10) {
    try {
      const outdated = JSON.parse(outdatedGlobal);
      const count = Object.keys(outdated).length;
      if (count > 5) {
        detectedIssues.push({
          type: 'dependencies',
          severity: 'low',
          title: `${count} outdated global packages`,
          message: 'Outdated global npm packages detected',
          suggestion: 'Update global packages for security and features',
          command: 'npm update -g'
        });
      }
    } catch (e) {
      // Ignore JSON parse errors
    }
  }

  // Check for Docker containers running
  const dockerContainers = safeExec('docker ps -q 2>/dev/null | wc -l');
  if (dockerContainers && parseInt(dockerContainers) > 5) {
    detectedIssues.push({
      type: 'performance',
      severity: 'medium',
      title: `${dockerContainers.trim()} Docker containers running`,
      message: 'Multiple Docker containers consuming resources',
      suggestion: 'Stop unused containers',
      command: 'docker ps'
    });
  }

  return {
    score: Math.max(0, score),
    status: score > 80 ? 'EXCELLENT' : score > 60 ? 'GOOD' : score > 40 ? 'FAIR' : 'POOR',
    issues,
    recommendations,
    detectedIssues // NEW: Include auto-detected issues
  };
}

function captureTopProcesses() {
  const info = { cpu: [], memory: [] };
  try {
    // macOS/Linux ps command
    // -A: all processes
    // -o: output format
    // sort by cpu/mem

    // Top 5 Memory
    const memOutput = safeExec('ps -A -o pid,pcpu,pmem,comm | sort -rnk 3 | head -n 5');
    if (memOutput) {
      info.memory = memOutput.split('\n').map(line => {
        const parts = line.trim().split(/\s+/);
        return {
          pid: parts[0],
          cpu: parts[1],
          mem: parts[2],
          name: parts.slice(3).join(' ')
        };
      });
    }

    // Top 5 CPU
    const cpuOutput = safeExec('ps -A -o pid,pcpu,pmem,comm | sort -rnk 2 | head -n 5');
    if (cpuOutput) {
      info.cpu = cpuOutput.split('\n').map(line => {
        const parts = line.trim().split(/\s+/);
        return {
          pid: parts[0],
          cpu: parts[1],
          mem: parts[2],
          name: parts.slice(3).join(' ')
        };
      });
    }
  } catch (error) {
    console.error('Error capturing processes:', error);
  }
  return info;
}

function captureSystemInfo() {
  return {
    platform: os.platform(),
    platformName: formatPlatformName(os.platform()),
    platformVersion: os.release(),
    arch: os.arch(),
    cpus: os.cpus().length,
    totalMemory: `${(os.totalmem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
    freeMemory: `${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB`,
    uptime: `${(os.uptime() / 3600).toFixed(1)} hours`,
    hostname: os.hostname(),
    homeDir: os.homedir()
  };
}

function capturePerformanceMetrics() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const memUsagePercent = ((usedMem / totalMem) * 100).toFixed(1);

  let diskInfo = null;
  try {
    const dfOutput = safeExec('df -h / | tail -1');
    if (dfOutput) {
      const parts = dfOutput.split(/\s+/);
      diskInfo = {
        total: parts[1],
        used: parts[2],
        available: parts[3],
        usagePercent: parts[4]?.replace('%', ''),
        status: parseInt(parts[4]) > 90 ? 'CRITICAL' : parseInt(parts[4]) > 80 ? 'HIGH' : 'OK'
      };
    }
  } catch (e) {
    // Ignore disk check errors
  }

  const uptimeHours = (os.uptime() / 3600).toFixed(1);

  return {
    memory: {
      total: `${(totalMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
      used: `${(usedMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
      free: `${(freeMem / 1024 / 1024 / 1024).toFixed(2)} GB`,
      usagePercent: memUsagePercent,
      pressure: memUsagePercent > 90 ? 'HIGH' : memUsagePercent > 75 ? 'MEDIUM' : 'LOW'
    },
    uptime: {
      hours: uptimeHours,
      status: uptimeHours > 168 ? 'NEEDS_RESTART' : uptimeHours > 72 ? 'LONG' : 'OK'
    },
    disk: diskInfo
  };
}

function captureVSCodeInfo() {
  const info = { available: false };

  try {
    const version = safeExec('code --version');
    if (version) {
      info.available = true;
      info.version = version.split('\n')[0];
    }

    const extensionsDir = path.join(os.homedir(), '.vscode', 'extensions');
    if (fs.existsSync(extensionsDir)) {
      const extensions = fs.readdirSync(extensionsDir);
      info.totalExtensions = extensions.length;
    }
  } catch (e) {
    // VSCode not available
  }

  return info;
}

function captureAugmentInfo() {
  const info = { installed: false };

  try {
    const extensionsDir = path.join(os.homedir(), '.vscode', 'extensions');
    if (fs.existsSync(extensionsDir)) {
      const extensions = fs.readdirSync(extensionsDir);
      const augmentExts = extensions.filter(ext => ext.includes('augmentcode'));

      if (augmentExts.length > 0) {
        info.installed = true;
        const latestExt = augmentExts[0];
        const match = latestExt.match(/augmentcode\.augment-(.+)-(.+)/);
        if (match) {
          info.version = match[2];
          info.channel = match[1];
        }
      }
    }
  } catch (e) {
    // Augment not available
  }

  return info;
}

function captureGitInfo() {
  const info = { available: false };

  try {
    const branch = safeExec('git rev-parse --abbrev-ref HEAD');
    if (branch) {
      info.available = true;
      info.branch = branch;
      info.commit = safeExec('git rev-parse --short HEAD');

      const status = safeExec('git status --porcelain');
      info.isClean = !status || status.length === 0;
      info.uncommittedChanges = status ? status.split('\n').length : 0;
    }
  } catch (e) {
    // Not in a git repository
  }

  return info;
}

function captureEnvironmentInfo() {
  return {
    node: safeExec('node --version'),
    npm: safeExec('npm --version'),
    shell: process.env.SHELL || 'unknown',
    cwd: process.cwd(),
    locale: process.env.LANG || 'unknown',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  };
}

function captureNetworkInfo() {
  const info = { internetConnected: false };

  try {
    // Quick internet check
    const ping = safeExec('ping -c 1 -W 1 8.8.8.8');
    info.internetConnected = ping !== null;

    if (info.internetConnected) {
      const publicIp = safeExec('curl -s ifconfig.me');
      if (publicIp) {
        info.publicIp = publicIp;
      }
    }
  } catch (e) {
    // Network check failed
  }

  return info;
}
