import path from 'path';
import chalk from 'chalk';
import Table from 'cli-table3';
import logger from '../core/logger.js';
import SecurityScanner from '../lib/scanner.js';
import { showSuccessBanner, showCelebration } from '../utils/banners.js';

/**
 * Format vulnerability severity with color
 */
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

/**
 * Display scan results in a formatted table
 */
function displayResults(results, showCelebrationIfClean = false) {
  if (results.length === 0) {
    if (showCelebrationIfClean) {
      showCelebration();
    } else {
      logger.success('No vulnerabilities found!');
    }
    return;
  }

  for (const result of results) {
    logger.section(`${result.file}`);

    const table = new Table({
      head: [
        chalk.bold('Line'),
        chalk.bold('Severity'),
        chalk.bold('ID'),
        chalk.bold('Description')
      ],
      colWidths: [8, 12, 20, 60],
      wordWrap: true,
      style: {
        head: ['cyan']
      }
    });

    // Sort by severity
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    const sorted = result.vulnerabilities.sort((a, b) =>
      (severityOrder[a.severity.toLowerCase()] || 4) -
      (severityOrder[b.severity.toLowerCase()] || 4)
    );

    for (const vuln of sorted) {
      table.push([
        chalk.gray(vuln.line),
        formatSeverity(vuln.severity),
        chalk.cyan(vuln.id),
        vuln.description
      ]);
    }

    console.log(table.toString());
    logger.newline();
  }
}

/**
 * Display scan statistics
 */
function displayStats(stats) {
  logger.divider('═', 60);
  logger.section('Scan Summary');

  const statsData = [
    ['Files Scanned', chalk.cyan(stats.filesScanned)],
    ['Total Vulnerabilities', chalk.cyan(stats.vulnerabilitiesFound)],
    ['', ''],
    ['Critical', chalk.red.bold(stats.criticalCount)],
    ['High', chalk.red(stats.highCount)],
    ['Medium', chalk.yellow(stats.mediumCount)],
    ['Low', chalk.blue(stats.lowCount)]
  ];

  statsData.forEach(([label, value]) => {
    if (label) {
      console.log(`  ${label.padEnd(25)} ${value}`);
    } else {
      console.log();
    }
  });

  logger.divider('═', 60);
}

/**
 * Main scan command
 */
export default async function scanCommand(options = {}) {
  try {
    const {
      path: scanPath = '.',
      keyword = '',
      output = null,
      format = 'table',
      verbose = false
    } = options;

    // Create scanner
    const scanner = new SecurityScanner({
      keyword,
      verbose
    });

    // Run scan
    const results = await scanner.scan(scanPath);
    const stats = scanner.getStats();

    // Display results
    logger.newline();

    if (format === 'json') {
      console.log(JSON.stringify({ stats, results }, null, 2));
    } else {
      // Show results
      displayResults(results, true);

      // Show awesome success banner
      showSuccessBanner({
        filesScanned: stats.filesScanned,
        vulnerabilitiesFound: stats.vulnerabilitiesFound,
        critical: stats.criticalCount,
        high: stats.highCount,
        medium: stats.mediumCount,
        low: stats.lowCount
      });
    }

    // Export if requested
    if (output) {
      const outputFormat = output.endsWith('.md') ? 'markdown' :
                          output.endsWith('.json') ? 'json' : 'json';

      const exportPath = outputFormat === 'markdown'
        ? await scanner.exportMarkdown(output)
        : await scanner.exportJSON(output);

      logger.newline();
      logger.success(`Report exported to: ${chalk.cyan(exportPath)}`);
    }

    // Exit with error code if critical or high vulnerabilities found
    if (stats.criticalCount > 0 || stats.highCount > 0) {
      process.exit(1);
    }
  } catch (error) {
    logger.error('Scan failed:', error.message);
    if (options.verbose) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}
