/**
 * Terminal UI helpers - colors and icons
 */

// ANSI color codes
export const colors = {
  reset: '\x1b[0m',
  bold: (s) => `\x1b[1m${s}\x1b[22m`,
  dim: (s) => `\x1b[2m${s}\x1b[22m`,
  italic: (s) => `\x1b[3m${s}\x1b[23m`,
  underline: (s) => `\x1b[4m${s}\x1b[24m`,
  
  // Colors
  black: (s) => `\x1b[30m${s}\x1b[39m`,
  red: (s) => `\x1b[31m${s}\x1b[39m`,
  green: (s) => `\x1b[32m${s}\x1b[39m`,
  yellow: (s) => `\x1b[33m${s}\x1b[39m`,
  blue: (s) => `\x1b[34m${s}\x1b[39m`,
  magenta: (s) => `\x1b[35m${s}\x1b[39m`,
  cyan: (s) => `\x1b[36m${s}\x1b[39m`,
  white: (s) => `\x1b[37m${s}\x1b[39m`,
  
  // Bright colors
  brightBlack: (s) => `\x1b[90m${s}\x1b[39m`,
  brightRed: (s) => `\x1b[91m${s}\x1b[39m`,
  brightGreen: (s) => `\x1b[92m${s}\x1b[39m`,
  brightYellow: (s) => `\x1b[93m${s}\x1b[39m`,
  brightBlue: (s) => `\x1b[94m${s}\x1b[39m`,
  brightMagenta: (s) => `\x1b[95m${s}\x1b[39m`,
  brightCyan: (s) => `\x1b[96m${s}\x1b[39m`,
  brightWhite: (s) => `\x1b[97m${s}\x1b[39m`,
  
  // Background colors
  bgRed: (s) => `\x1b[41m${s}\x1b[49m`,
  bgGreen: (s) => `\x1b[42m${s}\x1b[49m`,
  bgYellow: (s) => `\x1b[43m${s}\x1b[49m`,
  bgBlue: (s) => `\x1b[44m${s}\x1b[49m`,
  bgMagenta: (s) => `\x1b[45m${s}\x1b[49m`,
  bgCyan: (s) => `\x1b[46m${s}\x1b[49m`,
};

// Unicode icons (with fallbacks for terminals that don't support them)
export const icons = {
  // System
  computer: '💻',
  cpu: '⚡',
  memory: '🧠',
  disk: '💾',
  clock: '⏱️',
  network: '🌐',
  
  // Git
  branch: '🌿',
  commit: '📝',
  changes: '📋',
  remote: '☁️',
  
  // Status
  check: '✓',
  cross: '✗',
  warning: '⚠',
  info: 'ℹ',
  
  // Runtimes
  node: '⬢',
  npm: '📦',
  python: '🐍',
  go: '🐹',
  rust: '🦀',
  deno: '🦕',
  
  // Editors
  vscode: '💎',
  vim: '📟',
  
  // Project
  package: '📦',
  framework: '🔧',
  deps: '🔗',
  pm: '📋',
  
  // Health
  health: '🩺',
};

/**
 * Print the banner
 */
export function printBanner() {
  const banner = `
${colors.cyan(colors.bold('  ╭──────────────────────────────────────────────────╮'))}
${colors.cyan(colors.bold('  │'))}  ${colors.bold('devcontext')} ${colors.dim('— your dev environment, decoded')}   ${colors.cyan(colors.bold('│'))}
${colors.cyan(colors.bold('  ╰──────────────────────────────────────────────────╯'))}
`;
  console.log(banner);
}

/**
 * Print an error message
 */
export function printError(message) {
  console.error(`\n${colors.red(colors.bold('Error:'))} ${message}\n`);
}

/**
 * Print a success message
 */
export function printSuccess(message) {
  console.log(`\n${colors.green(colors.bold('✓'))} ${message}\n`);
}

/**
 * Print a warning message
 */
export function printWarning(message) {
  console.log(`\n${colors.yellow(colors.bold('⚠'))} ${message}\n`);
}

/**
 * Simple spinner for async operations
 */
export function createSpinner(message) {
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let i = 0;
  
  const interval = setInterval(() => {
    process.stdout.write(`\r${colors.cyan(frames[i])} ${message}`);
    i = (i + 1) % frames.length;
  }, 80);
  
  return {
    stop: (success = true) => {
      clearInterval(interval);
      const icon = success ? colors.green('✓') : colors.red('✗');
      process.stdout.write(`\r${icon} ${message}\n`);
    }
  };
}

/**
 * Progress bar
 */
export function progressBar(current, total, width = 30) {
  const percent = current / total;
  const filled = Math.round(width * percent);
  const empty = width - filled;
  
  const bar = colors.cyan('█'.repeat(filled)) + colors.dim('░'.repeat(empty));
  return `${bar} ${Math.round(percent * 100)}%`;
}

/**
 * Format a table
 */
export function formatTable(rows, headers = null) {
  // Calculate column widths
  const allRows = headers ? [headers, ...rows] : rows;
  const colWidths = [];
  
  for (const row of allRows) {
    row.forEach((cell, i) => {
      const len = String(cell).length;
      colWidths[i] = Math.max(colWidths[i] || 0, len);
    });
  }
  
  // Format rows
  const formatRow = (row) => {
    return row.map((cell, i) => String(cell).padEnd(colWidths[i])).join('  ');
  };
  
  const lines = [];
  
  if (headers) {
    lines.push(colors.bold(formatRow(headers)));
    lines.push(colors.dim(colWidths.map(w => '─'.repeat(w)).join('  ')));
  }
  
  for (const row of rows) {
    lines.push(formatRow(row));
  }
  
  return lines.join('\n');
}

/**
 * Box around text
 */
export function box(text, options = {}) {
  const { padding = 1, borderColor = colors.cyan } = options;
  const lines = text.split('\n');
  const maxWidth = Math.max(...lines.map(l => l.length));
  const paddedWidth = maxWidth + padding * 2;
  
  const horizontal = borderColor('─'.repeat(paddedWidth + 2));
  const top = borderColor('╭') + horizontal.slice(1, -1) + borderColor('╮');
  const bottom = borderColor('╰') + horizontal.slice(1, -1) + borderColor('╯');
  
  const paddedLines = lines.map(line => {
    const padded = ' '.repeat(padding) + line + ' '.repeat(maxWidth - line.length + padding);
    return borderColor('│') + padded + borderColor('│');
  });
  
  return [top, ...paddedLines, bottom].join('\n');
}


