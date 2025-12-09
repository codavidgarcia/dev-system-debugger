/**
 * Simple argument parser - no dependencies needed
 */
export function parseArgs(argv) {
  const args = {
    // Output format
    format: 'pretty',
    
    // Modes
    diagnose: false,
    project: false,
    minimal: false,
    
    // Options
    copy: false,
    noColor: false,
    quiet: false,
    debug: false,
    help: false,
    version: false
  };

  for (const arg of argv) {
    switch (arg) {
      // Formats
      case '--json':
        args.format = 'json';
        break;
      case '--markdown':
      case '--md':
        args.format = 'markdown';
        break;
      case '--slack':
        args.format = 'slack';
        break;
      case '--yaml':
        args.format = 'yaml';
        break;
      
      // Modes
      case '--diagnose':
      case '-d':
        args.diagnose = true;
        break;
      case '--project':
      case '-p':
        args.project = true;
        break;
      case '--minimal':
      case '-m':
        args.minimal = true;
        break;
      
      // Options
      case '--copy':
      case '-c':
        args.copy = true;
        break;
      case '--no-color':
        args.noColor = true;
        break;
      case '--quiet':
      case '-q':
        args.quiet = true;
        break;
      case '--debug':
        args.debug = true;
        break;
      case '--help':
      case '-h':
        args.help = true;
        break;
      case '--version':
      case '-v':
        args.version = true;
        break;
    }
  }

  // Environment overrides
  if (process.env.NO_COLOR || process.env.TERM === 'dumb') {
    args.noColor = true;
  }

  return args;
}


