import { execSync } from 'child_process';
import os from 'os';

/**
 * Copy text to system clipboard
 * Cross-platform: macOS, Windows, Linux (with xclip or xsel)
 */
export async function copyToClipboard(text) {
  const platform = os.platform();
  
  try {
    if (platform === 'darwin') {
      // macOS
      execSync('pbcopy', { input: text, encoding: 'utf-8' });
      return true;
    } else if (platform === 'win32') {
      // Windows
      execSync('clip', { input: text, encoding: 'utf-8' });
      return true;
    } else if (platform === 'linux') {
      // Linux - try different clipboard tools
      try {
        execSync('xclip -selection clipboard', { input: text, encoding: 'utf-8' });
        return true;
      } catch {
        try {
          execSync('xsel --clipboard --input', { input: text, encoding: 'utf-8' });
          return true;
        } catch {
          // Try wl-copy for Wayland
          try {
            execSync('wl-copy', { input: text, encoding: 'utf-8' });
            return true;
          } catch {
            console.error('No clipboard tool found. Install xclip, xsel, or wl-clipboard.');
            return false;
          }
        }
      }
    } else {
      console.error(`Clipboard not supported on ${platform}`);
      return false;
    }
  } catch (error) {
    console.error('Failed to copy to clipboard:', error.message);
    return false;
  }
}


