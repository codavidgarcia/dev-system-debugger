# Testing Augment Companion

## Quick Start

### 1. Test in Development Mode

1. Open this folder in VS Code:
   ```bash
   code .
   ```

2. Press `F5` or go to Run → Start Debugging

3. A new VS Code window will open with the extension loaded

4. In the new window:
   - Look for the status bar item on the right (should show "✅ Augment: N/A")
   - Open Command Palette (`Cmd+Shift+P`)
   - Type "Augment:" to see all commands
   - Try "Augment: Show Health Dashboard"

### 2. Test Features

#### Performance Monitor
- The status bar shows current performance
- Click it to open the dashboard
- Simulated data is generated for demo purposes

#### Health Dashboard
- Shows all performance metrics
- Real-time updates every 5 seconds
- Try clicking the action buttons

#### Issue Reporter
- Run command: "Augment: Report Issue"
- Choose "Copy to Clipboard"
- Paste somewhere to see the generated report

#### Quick Fixes
- Run command: "Augment: Check Network"
- Try other troubleshooting commands
- Note: Some commands require Augment to be installed

### 3. Package as VSIX

To create an installable extension:

```bash
# Install vsce if you haven't
npm install -g @vscode/vsce

# Package the extension
vsce package
```

This creates `augment-companion-0.1.0.vsix`

### 4. Install VSIX

1. In VS Code, go to Extensions view
2. Click "..." menu → "Install from VSIX"
3. Select the `.vsix` file
4. Reload VS Code

## Testing Checklist

- [ ] Extension activates on startup
- [ ] Status bar item appears
- [ ] Dashboard opens and displays data
- [ ] Issue reporter generates report
- [ ] Quick fixes show appropriate dialogs
- [ ] Network check works
- [ ] Commands appear in Command Palette
- [ ] No console errors

## Known Limitations (MVP)

1. **Performance data is simulated** - In production, this would come from monitoring actual Augment activity
2. **Log reading is basic** - Needs more robust parsing for different log formats
3. **No real-time log watching yet** - Would need file watchers for live monitoring
4. **Limited error detection** - More patterns needed for comprehensive detection

## Next Steps for Production

1. **Implement real monitoring**:
   - Hook into VS Code extension API to monitor Augment
   - Watch Augment log files in real-time
   - Parse logs to extract performance data

2. **Enhanced diagnostics**:
   - Detect specific error patterns
   - Correlate errors with system state
   - Provide more targeted fixes

3. **Better UX**:
   - Add charts/graphs to dashboard
   - Historical data tracking
   - Customizable alerts

4. **Testing**:
   - Add unit tests
   - Integration tests
   - Test with real Augment usage

## Troubleshooting

### Extension doesn't activate
- Check VS Code version (needs 1.80.0+)
- Check console for errors (Help → Toggle Developer Tools)

### Can't find Augment data
- Make sure Augment extension is installed
- Check if you're using VS Code or Cursor
- Paths are different for each editor

### Compilation errors
```bash
npm run compile
```
Check for TypeScript errors

### Want to see logs
- Open Developer Tools (Help → Toggle Developer Tools)
- Check Console tab for extension logs

## Feedback

Found a bug or have a suggestion? Open an issue!

