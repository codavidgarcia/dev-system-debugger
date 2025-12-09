/**
 * Smart Diagnostics Engine
 * Comprehensive environment analysis with actionable fixes
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

function exec(cmd, options = {}) {
    try {
        return execSync(cmd, { encoding: 'utf-8', timeout: 5000, ...options }).trim();
    } catch {
        return null;
    }
}

/**
 * Run comprehensive diagnostics on system context
 */
export function runDiagnostics(context) {
    const issues = [];

    // ============================================
    // SYSTEM CHECKS
    // ============================================

    // Memory pressure
    if (context.performance?.memory) {
        const memUsage = parseFloat(context.performance.memory.usagePercent);

        if (memUsage > 95) {
            issues.push({
                id: 'memory-critical',
                severity: 'critical',
                category: 'performance',
                title: 'Critical memory usage',
                description: `${memUsage}% memory used - system may become unstable`,
                impact: 'Application crashes, system freezes, data loss risk',
                suggestion: {
                    title: 'Free up memory immediately',
                    steps: [
                        'Close unused applications and browser tabs',
                        'Restart your IDE/editor',
                        'Check for memory leaks in running processes'
                    ],
                    commands: [
                        { label: 'Clear npm cache', command: 'npm cache clean --force' },
                        { label: 'Clear system cache (macOS)', command: 'sudo purge' }
                    ],
                    estimatedTime: '5 minutes'
                }
            });
        } else if (memUsage > 85) {
            issues.push({
                id: 'memory-high',
                severity: 'high',
                category: 'performance',
                title: 'High memory usage',
                description: `${memUsage}% memory in use`,
                impact: 'Slow performance, potential crashes',
                suggestion: {
                    title: 'Reduce memory usage',
                    steps: [
                        'Close unused browser tabs (each tab uses ~100-300MB)',
                        'Quit apps you\'re not actively using',
                        'Restart Docker if running many containers'
                    ],
                    estimatedTime: '3 minutes'
                }
            });
        }
    }

    // Disk space
    if (context.performance?.disk) {
        const diskUsage = parseInt(context.performance.disk.usagePercent);

        if (diskUsage > 95) {
            issues.push({
                id: 'disk-critical',
                severity: 'critical',
                category: 'storage',
                title: 'Disk space critically low',
                description: `Only ${context.performance.disk.available} free space remaining`,
                impact: 'Cannot save files, build failures, system instability',
                suggestion: {
                    title: 'Free up disk space immediately',
                    steps: [
                        'Clear package manager caches',
                        'Remove old node_modules folders',
                        'Clean Docker images and volumes',
                        'Empty trash'
                    ],
                    commands: [
                        { label: 'Clear npm cache', command: 'npm cache clean --force' },
                        { label: 'Find large node_modules', command: 'find ~ -name "node_modules" -type d -prune -exec du -sh {} \\; 2>/dev/null | sort -hr | head -10' },
                        { label: 'Docker cleanup', command: 'docker system prune -a --volumes' }
                    ],
                    estimatedTime: '10 minutes'
                }
            });
        } else if (diskUsage > 90) {
            issues.push({
                id: 'disk-low',
                severity: 'high',
                category: 'storage',
                title: 'Disk space running low',
                description: `${context.performance.disk.available} available (${100 - diskUsage}% free)`,
                impact: 'May run out of space soon during builds',
                suggestion: {
                    title: 'Clean up disk space',
                    commands: [
                        { label: 'Clear npm cache', command: 'npm cache clean --force' },
                        { label: 'Clear Homebrew cache', command: 'brew cleanup' }
                    ],
                    estimatedTime: '5 minutes'
                }
            });
        }
    }

    // System uptime
    if (context.performance?.uptime) {
        const uptimeHours = parseFloat(context.performance.uptime.hours);

        if (uptimeHours > 336) { // 2 weeks
            issues.push({
                id: 'uptime-critical',
                severity: 'medium',
                category: 'system',
                title: 'System needs a restart',
                description: `${Math.floor(uptimeHours / 24)} days without restart`,
                impact: 'Memory leaks accumulate, pending updates not applied',
                suggestion: {
                    title: 'Restart your computer',
                    steps: [
                        'Save all your work',
                        'Close all applications',
                        'Restart your computer'
                    ],
                    estimatedTime: '5 minutes'
                }
            });
        } else if (uptimeHours > 168) { // 1 week
            issues.push({
                id: 'uptime-long',
                severity: 'low',
                category: 'system',
                title: 'Consider restarting soon',
                description: `${Math.floor(uptimeHours / 24)} days uptime`,
                impact: 'A restart can improve overall performance',
                suggestion: {
                    title: 'Restart when convenient',
                    estimatedTime: '5 minutes'
                }
            });
        }
    }

    // ============================================
    // NODE.JS CHECKS
    // ============================================

    if (context.environment?.node) {
        const versionMatch = context.environment.node.match(/v?(\d+)/);
        if (versionMatch) {
            const majorVersion = parseInt(versionMatch[1]);

            if (majorVersion < 16) {
                issues.push({
                    id: 'node-eol',
                    severity: 'critical',
                    category: 'security',
                    title: 'Node.js version is end-of-life',
                    description: `Node ${context.environment.node} no longer receives security updates`,
                    impact: 'Security vulnerabilities, missing features, package incompatibility',
                    suggestion: {
                        title: 'Upgrade to Node.js LTS',
                        steps: [
                            'Install Node Version Manager (nvm) if not installed',
                            'Install and switch to Node 20 LTS'
                        ],
                        commands: [
                            { label: 'Install Node 20', command: 'nvm install 20' },
                            { label: 'Switch to Node 20', command: 'nvm use 20' },
                            { label: 'Set as default', command: 'nvm alias default 20' }
                        ],
                        docs: 'https://nodejs.org/en/about/releases/',
                        estimatedTime: '5 minutes'
                    }
                });
            } else if (majorVersion < 18) {
                issues.push({
                    id: 'node-old',
                    severity: 'medium',
                    category: 'environment',
                    title: 'Node.js could be updated',
                    description: `Node ${context.environment.node} works but Node 20 has better performance`,
                    impact: 'Missing performance optimizations and newer features',
                    suggestion: {
                        title: 'Consider upgrading to Node 20 LTS',
                        command: 'nvm install 20 && nvm use 20',
                        estimatedTime: '3 minutes'
                    }
                });
            } else if (majorVersion >= 21 && majorVersion % 2 === 1) {
                issues.push({
                    id: 'node-unstable',
                    severity: 'low',
                    category: 'environment',
                    title: 'Using non-LTS Node.js version',
                    description: `Node ${context.environment.node} is a current release, not LTS`,
                    impact: 'May have bugs, shorter support window',
                    suggestion: {
                        title: 'Consider using LTS for production',
                        steps: ['LTS versions are recommended for production use'],
                        docs: 'https://nodejs.org/en/about/releases/'
                    }
                });
            }
        }
    }

    // ============================================
    // GIT CHECKS
    // ============================================

    if (context.git?.available) {
        // Large uncommitted changes
        if (context.git.uncommittedChanges > 100) {
            issues.push({
                id: 'git-many-changes',
                severity: 'high',
                category: 'git',
                title: 'Large number of uncommitted changes',
                description: `${context.git.uncommittedChanges} uncommitted files`,
                impact: 'Risk of losing work, difficult to track changes',
                suggestion: {
                    title: 'Commit or stash your changes',
                    steps: [
                        'Review changes with git status',
                        'Stage and commit, or stash for later'
                    ],
                    commands: [
                        { label: 'See changes', command: 'git status' },
                        { label: 'Commit all', command: 'git add -A && git commit -m "WIP: Save progress"' },
                        { label: 'Stash changes', command: 'git stash push -m "WIP: description"' }
                    ],
                    estimatedTime: '2 minutes'
                }
            });
        } else if (context.git.uncommittedChanges > 50) {
            issues.push({
                id: 'git-some-changes',
                severity: 'medium',
                category: 'git',
                title: 'Uncommitted changes detected',
                description: `${context.git.uncommittedChanges} files with changes`,
                impact: 'Consider committing to preserve your work',
                suggestion: {
                    title: 'Commit your changes',
                    command: 'git add -A && git commit -m "Your message"',
                    estimatedTime: '1 minute'
                }
            });
        }

        // Dirty repo on main/master
        if (context.git.branch && ['main', 'master'].includes(context.git.branch) && !context.git.isClean) {
            issues.push({
                id: 'git-dirty-main',
                severity: 'medium',
                category: 'git',
                title: 'Uncommitted changes on main branch',
                description: 'You have changes directly on the main branch',
                impact: 'Best practice is to work on feature branches',
                suggestion: {
                    title: 'Create a feature branch',
                    command: 'git checkout -b feature/your-feature-name',
                    estimatedTime: '1 minute'
                }
            });
        }
    }

    // ============================================
    // NETWORK CHECKS
    // ============================================

    if (context.network && !context.network.internetConnected) {
        issues.push({
            id: 'network-offline',
            severity: 'high',
            category: 'network',
            title: 'No internet connection',
            description: 'Cannot reach external services',
            impact: 'Cannot install packages, fetch data, or access cloud services',
            suggestion: {
                title: 'Troubleshoot connection',
                steps: [
                    'Check WiFi/Ethernet connection',
                    'Restart your router',
                    'Check if specific services are blocked'
                ],
                commands: [
                    { label: 'Flush DNS (macOS)', command: 'sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder' },
                    { label: 'Flush DNS (Linux)', command: 'sudo systemd-resolve --flush-caches' }
                ],
                estimatedTime: '5 minutes'
            }
        });
    }

    // ============================================
    // VSCODE CHECKS
    // ============================================

    if (context.vscode && !context.vscode.available) {
        issues.push({
            id: 'vscode-not-in-path',
            severity: 'low',
            category: 'tools',
            title: 'VS Code CLI not in PATH',
            description: 'Cannot run "code" command from terminal',
            impact: 'Unable to open files/folders from command line',
            suggestion: {
                title: 'Add VS Code to PATH',
                steps: [
                    'Open VS Code',
                    'Press Cmd+Shift+P (macOS) or Ctrl+Shift+P (Windows/Linux)',
                    'Type "Shell Command: Install \'code\' command in PATH"',
                    'Select and run the command'
                ],
                docs: 'https://code.visualstudio.com/docs/setup/mac#_launching-from-the-command-line',
                estimatedTime: '1 minute'
            }
        });
    }

    // ============================================
    // PROCESS CHECKS
    // ============================================

    if (context.processes?.memory && context.processes.memory.length > 0) {
        const topProcess = context.processes.memory[0];
        const memPercent = parseFloat(topProcess.mem);

        if (memPercent > 20) {
            issues.push({
                id: 'process-memory-hog',
                severity: 'high',
                category: 'performance',
                title: `${topProcess.name} using excessive memory`,
                description: `${memPercent}% of total RAM consumed by single process`,
                impact: 'May slow down other applications significantly',
                suggestion: {
                    title: 'Restart or close the process',
                    steps: [
                        `Check if ${topProcess.name} is functioning correctly`,
                        'Restart the application if it seems stuck',
                        'Force quit if unresponsive'
                    ],
                    command: `kill -9 ${topProcess.pid}`,
                    warning: 'This will force quit the process and may lose unsaved work',
                    estimatedTime: '1 minute'
                }
            });
        } else if (memPercent > 10) {
            issues.push({
                id: 'process-high-memory',
                severity: 'medium',
                category: 'performance',
                title: `${topProcess.name} using significant memory`,
                description: `${memPercent}% of total RAM`,
                impact: 'May slow down system if more apps are opened',
                suggestion: {
                    title: 'Monitor or restart the process',
                    steps: [
                        `Check if ${topProcess.name} is needed`,
                        'Consider closing if not in active use'
                    ]
                }
            });
        }
    }

    // ============================================
    // DEVELOPMENT ENVIRONMENT CHECKS
    // ============================================

    // Check for common dev tools
    if (!exec('docker --version')) {
        issues.push({
            id: 'docker-not-installed',
            severity: 'low',
            category: 'tools',
            title: 'Docker not installed',
            description: 'Docker is not available on this system',
            impact: 'Cannot run containerized applications locally',
            suggestion: {
                title: 'Install Docker Desktop',
                docs: 'https://www.docker.com/products/docker-desktop/'
            }
        });
    } else {
        // Check if Docker is running
        const dockerRunning = exec('docker info 2>&1 | head -1');
        if (dockerRunning && dockerRunning.includes('Cannot connect')) {
            issues.push({
                id: 'docker-not-running',
                severity: 'low',
                category: 'tools',
                title: 'Docker is not running',
                description: 'Docker is installed but the daemon is not running',
                impact: 'Cannot use Docker until started',
                suggestion: {
                    title: 'Start Docker Desktop',
                    steps: ['Open Docker Desktop application']
                }
            });
        }
    }

    // ============================================
    // SECURITY CHECKS (npm audit)
    // ============================================
    
    const cwd = process.cwd();
    const packageJsonPath = path.join(cwd, 'package.json');
    
    if (fs.existsSync(packageJsonPath)) {
        // Check for security vulnerabilities
        const auditResult = exec('npm audit --json 2>/dev/null', { cwd, timeout: 30000 });
        if (auditResult) {
            try {
                const audit = JSON.parse(auditResult);
                const vulnerabilities = audit.metadata?.vulnerabilities || {};
                const critical = vulnerabilities.critical || 0;
                const high = vulnerabilities.high || 0;
                const moderate = vulnerabilities.moderate || 0;
                const total = critical + high + moderate;

                if (critical > 0) {
                    issues.push({
                        id: 'npm-critical-vulnerabilities',
                        severity: 'critical',
                        category: 'security',
                        title: `${critical} critical security vulnerabilities`,
                        description: `Found ${critical} critical vulnerabilities in dependencies`,
                        impact: 'Your application may be vulnerable to attacks',
                        suggestion: {
                            title: 'Fix security vulnerabilities',
                            steps: [
                                'Review the vulnerabilities',
                                'Update affected packages',
                                'If breaking changes, consider alternatives'
                            ],
                            commands: [
                                { label: 'View details', command: 'npm audit' },
                                { label: 'Auto-fix (safe)', command: 'npm audit fix' },
                                { label: 'Auto-fix (breaking)', command: 'npm audit fix --force' }
                            ],
                            warning: '--force may introduce breaking changes',
                            estimatedTime: '10-30 minutes'
                        }
                    });
                } else if (high > 0) {
                    issues.push({
                        id: 'npm-high-vulnerabilities',
                        severity: 'high',
                        category: 'security',
                        title: `${high} high severity vulnerabilities`,
                        description: `Found ${high} high severity vulnerabilities in dependencies`,
                        impact: 'Security risk - should be addressed soon',
                        suggestion: {
                            title: 'Fix security vulnerabilities',
                            commands: [
                                { label: 'View details', command: 'npm audit' },
                                { label: 'Auto-fix', command: 'npm audit fix' }
                            ],
                            estimatedTime: '10 minutes'
                        }
                    });
                } else if (moderate > 3) {
                    issues.push({
                        id: 'npm-moderate-vulnerabilities',
                        severity: 'medium',
                        category: 'security',
                        title: `${moderate} moderate vulnerabilities`,
                        description: 'Multiple moderate security issues found',
                        impact: 'Lower risk but should be reviewed',
                        suggestion: {
                            title: 'Review and fix when possible',
                            command: 'npm audit fix',
                            estimatedTime: '5 minutes'
                        }
                    });
                }
            } catch (e) {
                // Ignore JSON parse errors
            }
        }

        // Check for outdated dependencies
        const outdatedResult = exec('npm outdated --json 2>/dev/null', { cwd, timeout: 30000 });
        if (outdatedResult && outdatedResult.length > 2) {
            try {
                const outdated = JSON.parse(outdatedResult);
                const outdatedCount = Object.keys(outdated).length;
                
                // Check for major version updates (potentially breaking)
                const majorUpdates = Object.entries(outdated).filter(([, info]) => {
                    const current = info.current?.split('.')[0];
                    const latest = info.latest?.split('.')[0];
                    return current && latest && current !== latest;
                });

                if (majorUpdates.length > 5) {
                    issues.push({
                        id: 'npm-major-outdated',
                        severity: 'medium',
                        category: 'dependencies',
                        title: `${majorUpdates.length} packages need major updates`,
                        description: 'Multiple packages have new major versions available',
                        impact: 'Missing new features, potential security fixes',
                        suggestion: {
                            title: 'Update dependencies carefully',
                            steps: [
                                'Review changelog for breaking changes',
                                'Update one at a time and test',
                                'Consider using npm-check-updates'
                            ],
                            commands: [
                                { label: 'View outdated', command: 'npm outdated' },
                                { label: 'Interactive update', command: 'npx npm-check-updates -i' }
                            ],
                            estimatedTime: '15-60 minutes'
                        }
                    });
                } else if (outdatedCount > 20) {
                    issues.push({
                        id: 'npm-many-outdated',
                        severity: 'low',
                        category: 'dependencies',
                        title: `${outdatedCount} outdated packages`,
                        description: 'Many packages have updates available',
                        impact: 'May be missing bug fixes and improvements',
                        suggestion: {
                            title: 'Update dependencies',
                            commands: [
                                { label: 'Update minor/patch', command: 'npm update' },
                                { label: 'View outdated', command: 'npm outdated' }
                            ],
                            estimatedTime: '5 minutes'
                        }
                    });
                }
            } catch (e) {
                // Ignore JSON parse errors
            }
        }
    }

    // ============================================
    // CALCULATE HEALTH SCORE
    // ============================================

    const healthScore = calculateHealthScore(issues);

    return {
        issues,
        healthScore,
        status: getHealthStatus(healthScore),
        timestamp: new Date().toISOString(),
        summary: generateSummary(issues, healthScore),
        checksRun: issues.length > 0 ? countChecks() : 0
    };
}

function countChecks() {
    // Approximate number of checks we run
    return 15;
}

function calculateHealthScore(issues) {
    let score = 100;

    issues.forEach(issue => {
        switch (issue.severity) {
            case 'critical':
                score -= 25;
                break;
            case 'high':
                score -= 15;
                break;
            case 'medium':
                score -= 8;
                break;
            case 'low':
                score -= 3;
                break;
        }
    });

    return Math.max(0, Math.min(100, score));
}

function getHealthStatus(score) {
    if (score >= 90) return 'EXCELLENT';
    if (score >= 75) return 'GOOD';
    if (score >= 60) return 'FAIR';
    if (score >= 40) return 'POOR';
    return 'CRITICAL';
}

function generateSummary(issues, score) {
    if (issues.length === 0) {
        return 'All systems nominal. No issues detected.';
    }

    const critical = issues.filter(i => i.severity === 'critical').length;
    const high = issues.filter(i => i.severity === 'high').length;
    const medium = issues.filter(i => i.severity === 'medium').length;
    const low = issues.filter(i => i.severity === 'low').length;

    const parts = [];
    if (critical > 0) parts.push(`${critical} critical`);
    if (high > 0) parts.push(`${high} high`);
    if (medium > 0) parts.push(`${medium} medium`);
    if (low > 0) parts.push(`${low} low`);

    return `Detected ${issues.length} issue${issues.length > 1 ? 's' : ''}: ${parts.join(', ')} priority`;
}
