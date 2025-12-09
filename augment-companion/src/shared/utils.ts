import * as os from 'os';
import * as path from 'path';

/**
 * Get platform-specific paths for Augment data
 */
export class AugmentPaths {
  static getAugmentDataPath(): string {
    const platform = os.platform();
    const home = os.homedir();

    // Try both VS Code and Cursor paths
    const paths = this.getAllPossiblePaths(platform, home);
    
    // Return the first path that exists (we'll check in the caller)
    return paths[0];
  }

  static getAllPossiblePaths(platform: string, home: string): string[] {
    const paths: string[] = [];

    switch (platform) {
      case 'darwin':
        // VS Code paths
        paths.push(path.join(home, 'Library/Application Support/Code/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(home, 'Library/Application Support/Code/User/globalStorage/augment.vscode-augment-nightly'));
        // Cursor paths
        paths.push(path.join(home, 'Library/Application Support/Cursor/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(home, 'Library/Application Support/Cursor/User/globalStorage/augment.vscode-augment-nightly'));
        break;
      
      case 'win32':
        const appData = process.env.APPDATA || path.join(home, 'AppData/Roaming');
        paths.push(path.join(appData, 'Code/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(appData, 'Code/User/globalStorage/augment.vscode-augment-nightly'));
        paths.push(path.join(appData, 'Cursor/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(appData, 'Cursor/User/globalStorage/augment.vscode-augment-nightly'));
        break;
      
      case 'linux':
        paths.push(path.join(home, '.config/Code/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(home, '.config/Code/User/globalStorage/augment.vscode-augment-nightly'));
        paths.push(path.join(home, '.config/Cursor/User/globalStorage/augment.vscode-augment'));
        paths.push(path.join(home, '.config/Cursor/User/globalStorage/augment.vscode-augment-nightly'));
        break;
    }

    return paths;
  }

  static getAugmentCachePath(): string {
    const platform = os.platform();
    const home = os.homedir();

    switch (platform) {
      case 'darwin':
        return path.join(home, 'Library/Caches/augment.augment');
      case 'win32':
        return path.join(process.env.LOCALAPPDATA || '', 'augment.augment/Cache');
      case 'linux':
        return path.join(home, '.cache/augment.augment');
      default:
        return '';
    }
  }

  static getWorkspaceStoragePaths(platform: string, home: string): string[] {
    const paths: string[] = [];

    switch (platform) {
      case 'darwin':
        paths.push(path.join(home, 'Library/Application Support/Code/User/workspaceStorage'));
        paths.push(path.join(home, 'Library/Application Support/Cursor/User/workspaceStorage'));
        break;
      case 'win32':
        const appData = process.env.APPDATA || path.join(home, 'AppData/Roaming');
        paths.push(path.join(appData, 'Code/User/workspaceStorage'));
        paths.push(path.join(appData, 'Cursor/User/workspaceStorage'));
        break;
      case 'linux':
        paths.push(path.join(home, '.config/Code/User/workspaceStorage'));
        paths.push(path.join(home, '.config/Cursor/User/workspaceStorage'));
        break;
    }

    return paths;
  }
}

/**
 * Format platform name for display
 */
export function formatPlatformName(platform: string): string {
  const platformMap: Record<string, string> = {
    'darwin': 'macOS',
    'win32': 'Windows',
    'linux': 'Linux'
  };
  return platformMap[platform] || platform;
}

/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format duration in milliseconds to human-readable string
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${(ms / 60000).toFixed(1)}m`;
}

/**
 * Parse log line to extract structured data
 */
export function parseLogLine(line: string): { timestamp?: Date; level?: string; message?: string; duration?: number } | null {
  // Try different log formats
  
  // Format 1: [2025-12-03T10:30:45.123Z] [INFO] Message
  const regex1 = /\[(.+?)\] \[(.+?)\] (.+)/;
  const match1 = line.match(regex1);
  
  if (match1) {
    const [, timestamp, level, message] = match1;
    const durationMatch = message.match(/(\d+)ms/);
    const duration = durationMatch ? parseInt(durationMatch[1]) : undefined;
    
    return {
      timestamp: new Date(timestamp),
      level,
      message,
      duration
    };
  }

  // Format 2: Simple format without brackets
  const regex2 = /(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)\s+(\w+)\s+(.+)/;
  const match2 = line.match(regex2);
  
  if (match2) {
    const [, timestamp, level, message] = match2;
    return {
      timestamp: new Date(timestamp),
      level,
      message
    };
  }

  return null;
}

