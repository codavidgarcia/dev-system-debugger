# Augment Companion - Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        VS Code / Cursor                      │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           Augment Extension (Target)                   │ │
│  │  - Generates logs                                      │ │
│  │  - Stores config                                       │ │
│  │  - Writes to workspace storage                         │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │        Augment Companion (Our Extension)               │ │
│  │                                                         │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │ │
│  │  │ Performance  │  │    Issue     │  │    Quick     │ │ │
│  │  │   Monitor    │  │   Reporter   │  │    Fixes     │ │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘ │ │
│  │         ↓                  ↓                  ↓         │ │
│  │  ┌──────────────────────────────────────────────────┐  │ │
│  │  │              Dashboard (Webview)                 │  │ │
│  │  └──────────────────────────────────────────────────┘  │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↓                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              File System (Read Only)                   │ │
│  │  - ~/Library/.../augment.vscode-augment/               │ │
│  │  - Logs, Config, State, Cache                          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Extension Entry Point (`extension.ts`)
```typescript
activate() {
  - Initialize components
  - Register commands
  - Start monitoring
  - Show welcome message
}

deactivate() {
  - Cleanup resources
}
```

### 2. Performance Monitor (`monitors/performanceMonitor.ts`)
```typescript
class PerformanceMonitor {
  - Track response times
  - Calculate averages
  - Detect slow requests
  - Update status bar
  - Trigger alerts
}
```

**Data Flow:**
```
Augment Activity → Record Time → Calculate Stats → Update UI → Alert if Slow
```

### 3. Issue Reporter (`reporters/issueReporter.ts`)
```typescript
class IssueReporter {
  - Capture system info
  - Read Augment logs
  - Read Augment config
  - Get performance stats
  - Format as markdown
  - Copy to clipboard
}
```

**Data Flow:**
```
User Request → Gather Data → Format Report → Copy/Display
```

### 4. Quick Fixes (`troubleshooter/quickFixes.ts`)
```typescript
class QuickFixes {
  - Diagnose issues
  - Restart extension
  - Clear cache
  - Reset config
  - Check network
  - Auto-fix mode
}
```

**Data Flow:**
```
Detect Issue → Suggest Fix → User Confirms → Execute Action → Verify
```

### 5. Dashboard (`ui/dashboard.ts`)
```typescript
getDashboardHtml(stats) {
  - Render webview
  - Show statistics
  - Display recommendations
  - Provide action buttons
}
```

**Data Flow:**
```
Stats Update → Render HTML → Display in Webview → User Interaction → Execute Command
```

## Data Sources

### Augment Data Locations

#### macOS
```
~/Library/Application Support/Code/User/globalStorage/
  └── augment.vscode-augment/
      ├── augment-global-state/
      ├── augment-user-assets/
      └── augment-kv-store/

~/Library/Application Support/Code/User/workspaceStorage/
  └── {workspace-id}/
      └── Augment.vscode-augment/
          ├── augment-global-state/
          ├── augment-kv-store/
          └── Augment-Memories
```

#### Windows
```
%APPDATA%/Code/User/globalStorage/
  └── augment.vscode-augment/

%APPDATA%/Code/User/workspaceStorage/
  └── {workspace-id}/
      └── Augment.vscode-augment/
```

#### Linux
```
~/.config/Code/User/globalStorage/
  └── augment.vscode-augment/

~/.config/Code/User/workspaceStorage/
  └── {workspace-id}/
      └── Augment.vscode-augment/
```

## Command Flow

### Show Dashboard
```
User: Cmd+Shift+P → "Augment: Show Health Dashboard"
  ↓
extension.ts: showDashboard()
  ↓
performanceMonitor.getStats()
  ↓
dashboard.getDashboardHtml(stats)
  ↓
Create Webview Panel
  ↓
Display to User
```

### Report Issue
```
User: Cmd+Shift+P → "Augment: Report Issue"
  ↓
extension.ts: reportIssue()
  ↓
issueReporter.generateReport()
  ├── captureSystemInfo()
  ├── captureAugmentLogs()
  ├── captureAugmentConfig()
  └── getPerformanceStats()
  ↓
issueReporter.formatForGitHub()
  ↓
Copy to Clipboard / Show in Editor
```

### Quick Fix
```
User: Cmd+Shift+P → "Augment: Clear Cache"
  ↓
extension.ts: Command Handler
  ↓
quickFixes.clearAugmentCache()
  ↓
Show Confirmation Dialog
  ↓
User Confirms
  ↓
Delete Cache Directory
  ↓
Show Success Message
```

## State Management

### Performance Stats (In-Memory)
```typescript
{
  avgResponseTime: number,
  slowRequests: number,
  totalRequests: number,
  lastResponseTime: number,
  status: 'healthy' | 'degraded' | 'unhealthy',
  errorCount: number,
  warningCount: number
}
```

### No Persistent State
- All data is ephemeral (resets on reload)
- No database or storage needed
- Reads from Augment's files on-demand

## Security & Privacy

### Read-Only Access
- ✅ Reads Augment logs
- ✅ Reads Augment config
- ❌ Never modifies Augment files
- ❌ Never sends data to external servers

### Data Redaction
- API keys are redacted as `[REDACTED]`
- Sensitive config is filtered
- User controls what to share

### Local-Only
- All processing happens locally
- No telemetry
- No external API calls (except network check)

## Extension Lifecycle

```
VS Code Starts
  ↓
Extension Activates (onStartupFinished)
  ↓
Initialize Components
  ├── PerformanceMonitor
  ├── IssueReporter
  └── QuickFixes
  ↓
Register Commands
  ↓
Start Monitoring
  ↓
Show Welcome Message
  ↓
[Extension Running]
  ├── Monitor performance
  ├── Update status bar
  └── Wait for user commands
  ↓
VS Code Closes
  ↓
Extension Deactivates
  ↓
Cleanup Resources
```

## Future Enhancements

### Phase 2: Real Monitoring
- File watchers on Augment logs
- Real-time log parsing
- Actual performance tracking
- Error pattern detection

### Phase 3: Advanced Features
- Historical data tracking
- Charts and graphs
- Customizable alerts
- Export to CSV/JSON

### Phase 4: Integration
- GitHub issue creation
- Slack notifications
- Email reports
- Team dashboards

