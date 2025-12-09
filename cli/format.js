import { colors, icons } from './ui.js';

/**
 * Format context output for different targets
 */
export function formatOutput(context, options = {}) {
  const { format = 'pretty', diagnose = false, noColor = false } = options;

  switch (format) {
    case 'json':
      return {
        formatted: JSON.stringify(context, null, 2),
        plain: JSON.stringify(context, null, 2)
      };
    
    case 'yaml':
      return {
        formatted: toYaml(context),
        plain: toYaml(context)
      };
    
    case 'markdown':
      return {
        formatted: toMarkdown(context, diagnose),
        plain: toMarkdown(context, diagnose)
      };
    
    case 'slack':
      return {
        formatted: toSlack(context, diagnose),
        plain: toSlack(context, diagnose)
      };
    
    case 'pretty':
    default:
      const pretty = toPretty(context, diagnose, noColor);
      return {
        formatted: pretty,
        plain: stripAnsi(pretty)
      };
  }
}

// ============================================
// PRETTY (Terminal)
// ============================================

function toPretty(ctx, showDiagnose, noColor) {
  const c = noColor ? nullColors : colors;
  const lines = [];

  // System
  if (ctx.system) {
    lines.push(c.bold(c.cyan('─── System ───────────────────────────────────────')));
    lines.push(`${icons.computer}  ${c.bold('OS')}        ${ctx.system.os}`);
    lines.push(`${icons.cpu}  ${c.bold('CPU')}       ${ctx.system.cpus} cores (${ctx.system.arch})`);
    
    const memColor = ctx.system.memory.percent > 85 ? c.red : ctx.system.memory.percent > 75 ? c.yellow : c.green;
    lines.push(`${icons.memory}  ${c.bold('Memory')}    ${ctx.system.memory.used} / ${ctx.system.memory.total} ${memColor(`(${ctx.system.memory.percent}%)`)}`);
    
    if (ctx.system.disk) {
      const diskColor = ctx.system.disk.percent > 90 ? c.red : ctx.system.disk.percent > 80 ? c.yellow : c.green;
      lines.push(`${icons.disk}  ${c.bold('Disk')}      ${ctx.system.disk.used} / ${ctx.system.disk.total} ${diskColor(`(${ctx.system.disk.percent}%)`)}`);
    }
    
    lines.push(`${icons.clock}  ${c.bold('Uptime')}    ${ctx.system.uptime}`);
    lines.push('');
  }

  // Runtime
  if (ctx.runtime) {
    lines.push(c.bold(c.cyan('─── Runtime ──────────────────────────────────────')));
    
    for (const [name, version] of Object.entries(ctx.runtime)) {
      const icon = getIcon(name);
      lines.push(`${icon}  ${c.bold(capitalize(name))}${' '.repeat(Math.max(1, 8 - name.length))}${version}`);
    }
    lines.push('');
  }

  // Git
  if (ctx.git?.available) {
    lines.push(c.bold(c.cyan('─── Git ──────────────────────────────────────────')));
    lines.push(`${icons.branch}  ${c.bold('Branch')}    ${c.magenta(ctx.git.branch)}`);
    lines.push(`${icons.commit}  ${c.bold('Commit')}    ${c.dim(ctx.git.commit)} ${ctx.git.message || ''}`);
    
    if (ctx.git.dirty) {
      const changesColor = ctx.git.changes > 50 ? c.yellow : c.dim;
      lines.push(`${icons.changes}  ${c.bold('Status')}    ${changesColor(`${ctx.git.changes} uncommitted`)}`);
    } else {
      lines.push(`${icons.check}  ${c.bold('Status')}    ${c.green('Clean')}`);
    }
    
    if (ctx.git.ahead) lines.push(`   ${c.bold('Ahead')}     ${ctx.git.ahead} commits`);
    if (ctx.git.behind) lines.push(`   ${c.bold('Behind')}    ${ctx.git.behind} commits`);
    
    if (ctx.git.remote) {
      lines.push(`${icons.remote}  ${c.bold('Remote')}    ${c.dim(ctx.git.remote)}`);
    }
    lines.push('');
  }

  // Project
  if (ctx.project) {
    lines.push(c.bold(c.cyan('─── Project ──────────────────────────────────────')));
    
    if (ctx.project.name) {
      lines.push(`${icons.package}  ${c.bold('Name')}      ${ctx.project.name}${ctx.project.version ? ` ${c.dim(`v${ctx.project.version}`)}` : ''}`);
    }
    if (ctx.project.framework) {
      lines.push(`${icons.framework}  ${c.bold('Framework')} ${ctx.project.framework}`);
    }
    if (ctx.project.dependencies) {
      lines.push(`${icons.deps}  ${c.bold('Deps')}      ${ctx.project.dependencies.prod} prod, ${ctx.project.dependencies.dev} dev`);
    }
    if (ctx.project.packageManager) {
      lines.push(`${icons.pm}  ${c.bold('Package')}   ${ctx.project.packageManager}`);
    }
    if (ctx.project.nodeRequired) {
      lines.push(`${icons.node}  ${c.bold('Node Req')}  ${ctx.project.nodeRequired}`);
    }
    lines.push('');
  }

  // Editors
  if (ctx.editors) {
    lines.push(c.bold(c.cyan('─── Editors ──────────────────────────────────────')));
    for (const [name, version] of Object.entries(ctx.editors)) {
      const icon = getIcon(name);
      lines.push(`${icon}  ${c.bold(capitalize(name))}${' '.repeat(Math.max(1, 8 - name.length))}${version}`);
    }
    lines.push('');
  }

  // Network
  if (ctx.network) {
    lines.push(c.bold(c.cyan('─── Network ──────────────────────────────────────')));
    const status = ctx.network.online 
      ? `${c.green(icons.check)} Online` 
      : `${c.red(icons.cross)} Offline`;
    lines.push(`${icons.network}  ${c.bold('Status')}    ${status}`);
    lines.push('');
  }

  // Diagnostics
  if (showDiagnose && ctx.diagnostics) {
    const diag = ctx.diagnostics;
    lines.push(c.bold(c.cyan('─── Diagnostics ──────────────────────────────────')));
    
    const scoreColor = diag.score >= 90 ? c.green : diag.score >= 75 ? c.cyan : diag.score >= 60 ? c.yellow : c.red;
    lines.push(`${icons.health}  ${c.bold('Health')}    ${scoreColor(`${diag.score}/100`)} (${diag.status})`);
    lines.push('');

    if (diag.issues.length === 0) {
      lines.push(`   ${c.green(icons.check)} All systems nominal`);
    } else {
      for (const issue of diag.issues) {
        const icon = issue.severity === 'critical' ? c.red('●') 
                   : issue.severity === 'warning' ? c.yellow('●') 
                   : c.blue('●');
        lines.push(`   ${icon} ${c.bold(issue.title)}`);
        lines.push(`     ${c.dim(issue.description)}`);
        if (issue.fix) {
          lines.push(`     ${c.cyan('→')} ${issue.fix.split('\n')[0]}`);
          issue.fix.split('\n').slice(1).forEach(line => {
            lines.push(`       ${c.dim(line)}`);
          });
        }
        lines.push('');
      }
    }
  }

  // Footer
  lines.push(c.dim(`Captured at ${ctx.timestamp}`));

  return lines.join('\n');
}

// ============================================
// MARKDOWN
// ============================================

function toMarkdown(ctx, showDiagnose) {
  const lines = [];

  lines.push('## 🖥️ System Context\n');

  // System
  if (ctx.system) {
    lines.push('### System');
    lines.push(`| Metric | Value |`);
    lines.push(`|--------|-------|`);
    lines.push(`| OS | ${ctx.system.os} |`);
    lines.push(`| CPU | ${ctx.system.cpus} cores (${ctx.system.arch}) |`);
    lines.push(`| Memory | ${ctx.system.memory.used} / ${ctx.system.memory.total} (${ctx.system.memory.percent}%) |`);
    if (ctx.system.disk) {
      lines.push(`| Disk | ${ctx.system.disk.used} / ${ctx.system.disk.total} (${ctx.system.disk.percent}%) |`);
    }
    lines.push(`| Uptime | ${ctx.system.uptime} |`);
    lines.push('');
  }

  // Runtime
  if (ctx.runtime) {
    lines.push('### Runtime');
    lines.push('```');
    for (const [name, version] of Object.entries(ctx.runtime)) {
      lines.push(`${name}: ${version}`);
    }
    lines.push('```');
    lines.push('');
  }

  // Git
  if (ctx.git?.available) {
    lines.push('### Git');
    lines.push(`- **Branch:** \`${ctx.git.branch}\``);
    lines.push(`- **Commit:** \`${ctx.git.commit}\` ${ctx.git.message || ''}`);
    lines.push(`- **Status:** ${ctx.git.dirty ? `${ctx.git.changes} uncommitted` : 'Clean'}`);
    if (ctx.git.remote) {
      lines.push(`- **Remote:** ${ctx.git.remote}`);
    }
    lines.push('');
  }

  // Project
  if (ctx.project) {
    lines.push('### Project');
    if (ctx.project.name) lines.push(`- **Name:** ${ctx.project.name}${ctx.project.version ? ` v${ctx.project.version}` : ''}`);
    if (ctx.project.framework) lines.push(`- **Framework:** ${ctx.project.framework}`);
    if (ctx.project.dependencies) lines.push(`- **Dependencies:** ${ctx.project.dependencies.prod} prod, ${ctx.project.dependencies.dev} dev`);
    if (ctx.project.packageManager) lines.push(`- **Package Manager:** ${ctx.project.packageManager}`);
    lines.push('');
  }

  // Diagnostics
  if (showDiagnose && ctx.diagnostics) {
    const diag = ctx.diagnostics;
    lines.push('### Diagnostics');
    lines.push(`**Health Score:** ${diag.score}/100 (${diag.status})\n`);
    
    if (diag.issues.length === 0) {
      lines.push('✅ All systems nominal');
    } else {
      for (const issue of diag.issues) {
        const icon = issue.severity === 'critical' ? '🔴' : issue.severity === 'warning' ? '🟡' : '🔵';
        lines.push(`${icon} **${issue.title}**`);
        lines.push(`> ${issue.description}`);
        if (issue.fix) {
          lines.push(`> 💡 ${issue.fix.split('\n')[0]}`);
        }
        lines.push('');
      }
    }
  }

  lines.push(`---\n*Captured at ${ctx.timestamp}*`);

  return lines.join('\n');
}

// ============================================
// SLACK
// ============================================

function toSlack(ctx, showDiagnose) {
  const lines = [];

  lines.push('*🖥️ System Context*\n');

  // System
  if (ctx.system) {
    lines.push('*System*');
    lines.push(`• OS: ${ctx.system.os}`);
    lines.push(`• CPU: ${ctx.system.cpus} cores (${ctx.system.arch})`);
    lines.push(`• Memory: ${ctx.system.memory.used} / ${ctx.system.memory.total} (${ctx.system.memory.percent}%)`);
    if (ctx.system.disk) {
      lines.push(`• Disk: ${ctx.system.disk.used} / ${ctx.system.disk.total} (${ctx.system.disk.percent}%)`);
    }
    lines.push('');
  }

  // Runtime
  if (ctx.runtime) {
    lines.push('*Runtime*');
    for (const [name, version] of Object.entries(ctx.runtime)) {
      lines.push(`• ${capitalize(name)}: \`${version}\``);
    }
    lines.push('');
  }

  // Git
  if (ctx.git?.available) {
    lines.push('*Git*');
    lines.push(`• Branch: \`${ctx.git.branch}\``);
    lines.push(`• Commit: \`${ctx.git.commit}\` ${ctx.git.message || ''}`);
    lines.push(`• Status: ${ctx.git.dirty ? `${ctx.git.changes} uncommitted` : '✅ Clean'}`);
    lines.push('');
  }

  // Project
  if (ctx.project?.name) {
    lines.push('*Project*');
    lines.push(`• ${ctx.project.name}${ctx.project.version ? ` v${ctx.project.version}` : ''}`);
    if (ctx.project.framework) lines.push(`• Framework: ${ctx.project.framework}`);
    lines.push('');
  }

  // Diagnostics
  if (showDiagnose && ctx.diagnostics) {
    const diag = ctx.diagnostics;
    const scoreIcon = diag.score >= 90 ? '🟢' : diag.score >= 75 ? '🔵' : diag.score >= 60 ? '🟡' : '🔴';
    lines.push(`*Health:* ${scoreIcon} ${diag.score}/100 (${diag.status})`);
    
    if (diag.issues.length > 0) {
      lines.push('');
      for (const issue of diag.issues) {
        const icon = issue.severity === 'critical' ? '🔴' : issue.severity === 'warning' ? '🟡' : '🔵';
        lines.push(`${icon} *${issue.title}*: ${issue.description}`);
      }
    }
    lines.push('');
  }

  lines.push(`_Captured at ${ctx.timestamp}_`);

  return lines.join('\n');
}

// ============================================
// YAML
// ============================================

function toYaml(obj, indent = 0) {
  const lines = [];
  const prefix = '  '.repeat(indent);

  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined) continue;
    
    if (typeof value === 'object' && !Array.isArray(value)) {
      lines.push(`${prefix}${key}:`);
      lines.push(toYaml(value, indent + 1));
    } else if (Array.isArray(value)) {
      lines.push(`${prefix}${key}:`);
      for (const item of value) {
        if (typeof item === 'object') {
          lines.push(`${prefix}  -`);
          lines.push(toYaml(item, indent + 2));
        } else {
          lines.push(`${prefix}  - ${item}`);
        }
      }
    } else {
      lines.push(`${prefix}${key}: ${value}`);
    }
  }

  return lines.join('\n');
}

// ============================================
// HELPERS
// ============================================

const nullColors = {
  bold: s => s,
  dim: s => s,
  red: s => s,
  green: s => s,
  yellow: s => s,
  blue: s => s,
  magenta: s => s,
  cyan: s => s
};

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getIcon(name) {
  const iconMap = {
    node: icons.node,
    npm: icons.npm,
    yarn: icons.npm,
    pnpm: icons.npm,
    bun: icons.npm,
    python: icons.python,
    go: icons.go,
    rust: icons.rust,
    deno: icons.deno,
    vscode: icons.vscode,
    cursor: icons.vscode,
    vim: icons.vim,
    neovim: icons.vim
  };
  return iconMap[name.toLowerCase()] || '  ';
}

function stripAnsi(str) {
  return str.replace(/\x1B\[[0-9;]*m/g, '');
}


