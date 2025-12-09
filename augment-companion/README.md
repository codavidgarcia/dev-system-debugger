# Augment Companion

Performance monitoring, troubleshooting, and issue reporting for Augment Code.

## Features

### 📊 Performance Monitor
- Real-time monitoring of Augment response times
- Status bar indicator showing current performance
- Alerts when responses are slow (>30s)
- Tracks errors and warnings

### 🔧 Quick Troubleshooter
- Automatic detection of common issues
- One-click fixes:
  - Restart Augment extension
  - Clear cache
  - Reset configuration
  - Check network connectivity
- Auto-fix mode that diagnoses and suggests solutions

### 📋 Issue Reporter
- Generate complete issue reports in 30 seconds
- Automatically captures:
  - System information
  - Augment configuration
  - Recent logs
  - Performance statistics
- One-click copy to clipboard
- GitHub-ready markdown format

### 📈 Health Dashboard
- Visual overview of Augment performance
- Real-time statistics
- Actionable recommendations
- Quick access to all troubleshooting tools

## Usage

### Status Bar
The status bar shows Augment's current performance:
- ✅ Green: Healthy (<5s avg response)
- ⚠️ Yellow: Degraded (5-30s avg response)
- 🔴 Red: Unhealthy (>30s avg response)

Click the status bar to open the Health Dashboard.

### Commands
- `Augment: Show Health Dashboard` - View detailed performance metrics
- `Augment: Report Issue` - Generate and copy issue report
- `Augment: Restart Extension` - Reload VS Code to restart Augment
- `Augment: Clear Cache` - Clear Augment cache
- `Augment: Reset Configuration` - Reset Augment settings to defaults
- `Augment: Check Network` - Test connectivity to Augment API

### Settings
- `augmentCompanion.performanceThreshold` - Alert threshold in milliseconds (default: 30000)
- `augmentCompanion.enableNotifications` - Show notifications for slow responses (default: true)
- `augmentCompanion.autoReportErrors` - Auto-generate reports on errors (default: false)

## Requirements

- VS Code 1.80.0 or higher
- Augment extension installed

## Installation

### From VSIX (Development)
1. Download the `.vsix` file
2. Open VS Code
3. Go to Extensions view
4. Click "..." menu → "Install from VSIX"
5. Select the downloaded file

### From Marketplace (Coming Soon)
Search for "Augment Companion" in the VS Code Extensions marketplace.

## How It Works

Augment Companion monitors Augment by:
1. Tracking extension activity through VS Code APIs
2. Reading Augment's workspace storage and logs
3. Monitoring performance metrics
4. Detecting common issues automatically

**Privacy:** All data stays local. Nothing is sent to external servers unless you explicitly copy and share an issue report.

## Development

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode
npm run watch

# Package extension
npm install -g @vscode/vsce
vsce package
```

## Contributing

Issues and pull requests welcome!

## License

MIT

## Disclaimer

This is an unofficial companion tool for Augment Code. It is not affiliated with or endorsed by Augment.

---

**Made with ❤️ for the Augment community**

