/**
 * Smart diagnostics engine - cross-platform health checks
 */

export function diagnose(context) {
  const issues = [];
  let score = 100;

  // ============================================
  // SYSTEM CHECKS
  // ============================================

  // Memory pressure
  if (context.system?.memory) {
    const memPercent = context.system.memory.percent;
    if (memPercent > 95) {
      score -= 25;
      issues.push({
        severity: 'critical',
        title: 'Critical memory usage',
        description: `${memPercent}% memory in use - system may become unstable`,
        fix: 'Close unused applications, restart your IDE, or add more RAM'
      });
    } else if (memPercent > 85) {
      score -= 15;
      issues.push({
        severity: 'warning',
        title: 'High memory usage',
        description: `${memPercent}% memory in use`,
        fix: 'Close browser tabs and unused apps'
      });
    } else if (memPercent > 75) {
      score -= 5;
      issues.push({
        severity: 'info',
        title: 'Elevated memory usage',
        description: `${memPercent}% memory in use`,
        fix: 'Monitor and close apps if it gets higher'
      });
    }
  }

  // Disk space
  if (context.system?.disk) {
    const diskPercent = context.system.disk.percent;
    if (diskPercent > 95) {
      score -= 25;
      issues.push({
        severity: 'critical',
        title: 'Disk almost full',
        description: `Only ${context.system.disk.free} free space remaining`,
        fix: 'Delete old files, clear caches:\n  npm cache clean --force\n  docker system prune'
      });
    } else if (diskPercent > 90) {
      score -= 15;
      issues.push({
        severity: 'warning',
        title: 'Low disk space',
        description: `${context.system.disk.free} free (${100 - diskPercent}% available)`,
        fix: 'Clean up old node_modules, Docker images, or downloads'
      });
    }
  }

  // Uptime
  if (context.system?.uptime) {
    const uptimeStr = context.system.uptime;
    const days = parseInt(uptimeStr) || 0;
    
    if (days > 14) {
      score -= 10;
      issues.push({
        severity: 'warning',
        title: 'System needs a restart',
        description: `Uptime: ${uptimeStr} - memory leaks may have accumulated`,
        fix: 'Restart your computer when convenient'
      });
    } else if (days > 7) {
      score -= 5;
      issues.push({
        severity: 'info',
        title: 'Consider restarting soon',
        description: `Uptime: ${uptimeStr}`,
        fix: 'A restart can improve performance'
      });
    }
  }

  // ============================================
  // RUNTIME CHECKS
  // ============================================

  // Node.js version
  if (context.runtime?.node) {
    const nodeVersion = parseInt(context.runtime.node.replace('v', ''));
    
    if (nodeVersion < 16) {
      score -= 20;
      issues.push({
        severity: 'critical',
        title: 'Node.js is outdated',
        description: `${context.runtime.node} is no longer supported`,
        fix: 'Upgrade to Node 18 or 20 LTS:\n  nvm install 20\n  nvm use 20'
      });
    } else if (nodeVersion < 18) {
      score -= 10;
      issues.push({
        severity: 'warning',
        title: 'Node.js could be updated',
        description: `${context.runtime.node} works but newer is better`,
        fix: 'Consider upgrading to Node 20 LTS for improved performance'
      });
    }
  }

  // ============================================
  // GIT CHECKS
  // ============================================

  if (context.git?.available) {
    // Many uncommitted changes
    if (context.git.changes > 100) {
      score -= 10;
      issues.push({
        severity: 'warning',
        title: 'Large uncommitted changes',
        description: `${context.git.changes} uncommitted files`,
        fix: 'Commit your work or add files to .gitignore:\n  git add -A && git commit -m "WIP"'
      });
    } else if (context.git.changes > 50) {
      score -= 5;
      issues.push({
        severity: 'info',
        title: 'Uncommitted changes',
        description: `${context.git.changes} files with changes`,
        fix: 'Consider committing to preserve your work'
      });
    }

    // Behind remote
    if (context.git.behind > 0) {
      score -= 5;
      issues.push({
        severity: 'info',
        title: 'Branch is behind remote',
        description: `${context.git.behind} commits behind upstream`,
        fix: 'Pull latest changes:\n  git pull'
      });
    }
  }

  // ============================================
  // PROJECT CHECKS
  // ============================================

  if (context.project) {
    // Node version mismatch
    if (context.project.nodeRequired && context.runtime?.node) {
      const required = context.project.nodeRequired;
      const current = context.runtime.node;
      
      // Extract version numbers properly
      const requiredMatch = required.match(/(\d+)/);
      const currentMatch = current.match(/v?(\d+)/);
      
      if (requiredMatch && currentMatch) {
        const minVersion = parseInt(requiredMatch[1]);
        const currentVersion = parseInt(currentMatch[1]);
        
        if (currentVersion < minVersion) {
          score -= 15;
          issues.push({
            severity: 'warning',
            title: 'Node version mismatch',
            description: `Project requires ${required}, you have ${current}`,
            fix: `Switch to a compatible version:\n  nvm install ${minVersion}\n  nvm use ${minVersion}`
          });
        }
      }
    }

    // Large dependency count
    if (context.project.dependencies) {
      const total = context.project.dependencies.prod + context.project.dependencies.dev;
      if (total > 500) {
        score -= 5;
        issues.push({
          severity: 'info',
          title: 'Large number of dependencies',
          description: `${total} total packages (${context.project.dependencies.prod} prod, ${context.project.dependencies.dev} dev)`,
          fix: 'Consider auditing dependencies:\n  npx depcheck'
        });
      }
    }

    // Security vulnerabilities
    if (context.project.security) {
      const { critical, high, moderate } = context.project.security;
      if (critical > 0) {
        score -= 25;
        issues.push({
          severity: 'critical',
          title: `${critical} critical security vulnerabilities`,
          description: 'Critical security issues in dependencies',
          fix: 'Fix vulnerabilities immediately:\n  npm audit fix\n  npm audit fix --force'
        });
      } else if (high > 0) {
        score -= 15;
        issues.push({
          severity: 'warning',
          title: `${high} high severity vulnerabilities`,
          description: 'High security risk in dependencies',
          fix: 'Run: npm audit fix'
        });
      } else if (moderate > 3) {
        score -= 5;
        issues.push({
          severity: 'info',
          title: `${moderate} moderate vulnerabilities`,
          description: 'Some security issues to review',
          fix: 'Run: npm audit'
        });
      }
    }

    // Outdated packages
    if (context.project.outdated) {
      const { major, total } = context.project.outdated;
      if (major > 5) {
        score -= 10;
        issues.push({
          severity: 'warning',
          title: `${major} packages need major updates`,
          description: 'Multiple packages behind major versions',
          fix: 'Update carefully:\n  npx npm-check-updates -i'
        });
      } else if (total > 20) {
        score -= 5;
        issues.push({
          severity: 'info',
          title: `${total} outdated packages`,
          description: 'Many packages have updates available',
          fix: 'Run: npm update'
        });
      }
    }
  }

  // ============================================
  // NETWORK CHECKS
  // ============================================

  if (context.network && !context.network.online) {
    score -= 15;
    issues.push({
      severity: 'warning',
      title: 'No internet connection',
      description: 'Cannot reach external services',
      fix: 'Check your network connection'
    });
  }

  // ============================================
  // CALCULATE STATUS
  // ============================================

  let status;
  if (score >= 90) status = 'excellent';
  else if (score >= 75) status = 'good';
  else if (score >= 60) status = 'fair';
  else if (score >= 40) status = 'poor';
  else status = 'critical';

  return {
    score: Math.max(0, score),
    status,
    issues,
    summary: issues.length === 0 
      ? 'All systems nominal' 
      : `Found ${issues.length} issue${issues.length > 1 ? 's' : ''}`
  };
}


