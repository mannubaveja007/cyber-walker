#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import config from '../src/core/config.js';
import logger from '../src/core/logger.js';
import { showStartupBanner } from '../src/utils/banners.js';

// Commands
import configCommand from '../src/commands/config.js';
import scanCommand from '../src/commands/scan-new.js';
import chatCommand from '../src/commands/chat.js';

const program = new Command();

// Track if banner has been shown
let bannerShown = false;

// CLI metadata
program
  .name('cyber-walker')
  .description(chalk.cyan('🛡️  AI-Powered Cybersecurity Vulnerability Scanner'))
  .version('2.1.0')
  .option('-v, --verbose', 'Enable verbose logging');

// Global pre-action hook - show banner and handle verbose mode
program.hook('preAction', async (thisCommand) => {
  // Show startup banner on first command (unless it's --version or --help)
  const commandName = thisCommand.name();
  const skipBanner = process.argv.includes('--version') ||
                     process.argv.includes('-V') ||
                     process.argv.includes('--help') ||
                     process.argv.includes('-h');

  if (!bannerShown && !skipBanner && commandName !== 'cyber-walker') {
    await showStartupBanner({ version: '2.1.0', animated: true });
    bannerShown = true;
  }

  const opts = thisCommand.opts();
  if (opts.verbose) {
    logger.setVerbose(true);
    config.set('verbose', true);
  }
});

// Config command
program
  .command('config')
  .description('Manage configuration settings')
  .argument('[action]', 'Action: show, get, set, reset, edit', 'show')
  .argument('[key]', 'Configuration key')
  .argument('[value]', 'Configuration value')
  .action(configCommand);

// Scan command
program
  .command('scan')
  .description('Scan project for security vulnerabilities')
  .argument('[path]', 'Path to scan', '.')
  .option('-k, --keyword <keyword>', 'Filter by keyword')
  .option('-o, --output <file>', 'Export report (supports .json, .md)')
  .option('-f, --format <format>', 'Output format: table or json', 'table')
  .action(async (path, options) => {
    await scanCommand({ path, ...options });
  });

// Chat/AI command
program
  .command('chat')
  .alias('ai')
  .description('Start interactive AI security assistant')
  .action(chatCommand);

// Init command - setup wizard
program
  .command('init')
  .description('Initialize Cyber-Walker with guided setup')
  .action(async () => {
    const { showBox } = await import('../src/utils/banners.js');

    console.log(chalk.cyan.bold('\n🛡️  Cyber-Walker Setup\n'));

    try {
      // Check if API key is set
      const currentKey = config.get('apiKey');

      if (!currentKey && !process.env.GEMINI_API_KEY) {
        showBox('⚠️  API KEY REQUIRED', [
          'To use Cyber-Walker, you need a Gemini API key.',
          '',
          'Steps to get started:',
          '1. Visit: https://makersuite.google.com/app/apikey',
          '2. Generate your API key',
          '3. Run: cyber-walker config set apiKey YOUR_KEY',
          '',
          'Or set the GEMINI_API_KEY environment variable'
        ], 'yellow');
      } else {
        showBox('✅  SETUP COMPLETE', [
          'Your API key is configured and ready!',
          '',
          'Config file: ' + config.getConfigPath(),
          '',
          'Quick Commands:',
          '  cyber-walker scan      - Scan your project',
          '  cyber-walker chat      - AI security assistant',
          '  cyber-walker rules     - View security rules',
          '  cyber-walker info      - System information'
        ], 'green');
      }

      logger.newline();
    } catch (error) {
      logger.error('Setup failed:', error.message);
      process.exit(1);
    }
  });

// Info command
program
  .command('info')
  .description('Show system information and configuration')
  .action(() => {
    logger.section('Cyber-Walker Information');

    const apiKey = config.get('apiKey') || process.env.GEMINI_API_KEY;
    const hasApiKey = !!apiKey;

    console.log(`  ${chalk.bold('Version:')}         ${chalk.cyan('2.1.0')}`);
    console.log(`  ${chalk.bold('Config:')}          ${chalk.gray(config.getConfigPath())}`);
    console.log(`  ${chalk.bold('API Key:')}         ${hasApiKey ? chalk.green('✓ Configured') : chalk.red('✗ Not set')}`);
    console.log(`  ${chalk.bold('Model:')}           ${chalk.cyan(config.get('model'))}`);
    console.log(`  ${chalk.bold('Scan Patterns:')}   ${config.get('scanPatterns').length} patterns`);
    logger.newline();

    if (!hasApiKey) {
      logger.warn('Run "cyber-walker init" to complete setup');
    }
  });

// Rules command - list available security rules
program
  .command('rules')
  .description('List available security rules')
  .option('-s, --severity <level>', 'Filter by severity: critical, high, medium, low')
  .option('-c, --category <name>', 'Filter by category')
  .action(async (options) => {
    const { securityRules, getRulesBySeverity, getRulesByCategory } = await import('../src/utils/rules.js');

    let rules = securityRules;

    if (options.severity) {
      rules = getRulesBySeverity(options.severity);
    }

    if (options.category) {
      rules = getRulesByCategory(options.category);
    }

    logger.section(`Security Rules (${rules.length} total)`);

    for (const rule of rules) {
      console.log(chalk.cyan.bold(`\n${rule.id}`));
      console.log(`  ${chalk.bold('Category:')}     ${rule.category}`);
      console.log(`  ${chalk.bold('Severity:')}     ${formatSeverity(rule.severity)}`);
      console.log(`  ${chalk.bold('Description:')} ${rule.description}`);
    }

    logger.newline();
  });

// Helper function
function formatSeverity(severity) {
  const sev = severity.toLowerCase();
  switch (sev) {
    case 'critical':
      return chalk.red.bold('CRITICAL');
    case 'high':
      return chalk.red('HIGH');
    case 'medium':
      return chalk.yellow('MEDIUM');
    case 'low':
      return chalk.blue('LOW');
    default:
      return chalk.gray(severity);
  }
}

// Default action - show banner and help
program.action(async () => {
  if (!bannerShown) {
    await showStartupBanner({ version: '2.1.0', animated: true });
    bannerShown = true;
  }
  program.help();
});

// Error handling
process.on('unhandledRejection', (error) => {
  logger.error('Unhandled error:', error.message);
  if (config.get('verbose')) {
    console.error(error.stack);
  }
  process.exit(1);
});

// Show banner and help if no command provided
if (process.argv.length === 2) {
  await showStartupBanner({ version: '2.1.0', animated: true });
  bannerShown = true;
  program.help();
} else {
  // Parse command line arguments
  program.parse(process.argv);
}
