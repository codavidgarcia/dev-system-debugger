#!/usr/bin/env node

import { parseArgs } from './args.js';
import { captureContext } from './capture.js';
import { diagnose } from './diagnose.js';
import { formatOutput } from './format.js';
import { copyToClipboard } from './clipboard.js';
import { printBanner, printError } from './ui.js';

async function main() {
  const args = parseArgs(process.argv.slice(2));

  // Show help
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  // Show version
  if (args.version) {
    console.log('devcontext v1.0.0');
    process.exit(0);
  }

  try {
    // Capture context
    const context = await captureContext({
      minimal: args.minimal,
      project: args.project,
      cwd: process.cwd()
    });

    // Diagnose mode - add health analysis
    if (args.diagnose) {
      context.diagnostics = diagnose(context);
    }

    // Format output
    const output = formatOutput(context, {
      format: args.format,
      diagnose: args.diagnose,
      minimal: args.minimal,
      noColor: args.noColor
    });

    // Copy to clipboard if requested
    if (args.copy) {
      const copied = await copyToClipboard(output.plain || output.formatted);
      if (copied) {
        console.log('\n✅ Copied to clipboard!\n');
      }
    }

    // Print output
    if (!args.quiet) {
      if (args.format === 'pretty' && !args.noColor) {
        printBanner();
      }
      console.log(output.formatted);
    }

  } catch (error) {
    printError(error.message);
    if (args.debug) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

function printHelp() {
  console.log(`
  devcontext - Your dev environment, decoded.

  USAGE
    $ devcontext [options]

  OUTPUT FORMATS
    --json          Output as JSON (for scripts/parsing)
    --markdown      Output as Markdown (for GitHub issues)
    --slack         Output formatted for Slack
    --yaml          Output as YAML

  MODES
    --diagnose      Run health checks with fix suggestions
    --project       Focus on current project context
    --minimal       Just the essentials (fast)

  OPTIONS
    --copy          Copy output to clipboard
    --no-color      Disable colored output
    --quiet         No output (use with --copy)
    --debug         Show debug information
    --help          Show this help message
    --version       Show version

  EXAMPLES
    $ devcontext                    # Pretty terminal output
    $ devcontext --json             # JSON for parsing
    $ devcontext --markdown --copy  # Copy markdown to clipboard
    $ devcontext --diagnose         # Health check with fixes
    $ devcontext --project          # Current project analysis

  MORE INFO
    https://github.com/your-username/devcontext
`);
}

main();


