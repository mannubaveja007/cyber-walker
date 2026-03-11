import glob from 'fast-glob';
import fs from 'fs';
import ora from 'ora';
import chalk from 'chalk';
import cliProgress from 'cli-progress';
import Table from 'cli-table3';
import { owaspRules } from './owaspRules.js';

export async function scanFiles(keyword = '') {
  const patterns = ['**/*.java', '**/*.js', '**/pom.xml', '**/package.json'];
  const files = await glob(patterns, { ignore: ['node_modules/**'] });
  const results = [];

  const progress = new cliProgress.SingleBar({
    format: 'Scanning [{bar}] {percentage}% | {value}/{total} files | Current: {file}',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true
  });
  progress.start(files.length, 0, { file: '' });

  for (const file of files) {
    progress.update({ file });
    const spinner = ora(`Scanning ${chalk.cyan(file)}`).start();
    const content = fs.readFileSync(file, 'utf-8');

    const vulnerabilities = owaspRules
      .filter(rule => !keyword || rule.keywords.some(k => k.includes(keyword)))
      .filter(rule => rule.pattern.test(content))
      .map(rule => ({
        id: rule.id,
        severity: rule.severity,
        summary: rule.description
      }));

    results.push({ file, vulnerabilities });
    spinner.succeed(`Scanned ${chalk.green(file)}`);
    progress.increment();
  }

  progress.stop();
  return results;
}

export function printScanResults(scanResults) {
  for (const { file, vulnerabilities } of scanResults) {
    console.log(chalk.blue.bold(`\nFile: ${file}`));
    if (vulnerabilities.length === 0) {
      console.log(chalk.green('  ✅ No vulnerabilities found'));
      continue;
    }

    const table = new Table({
      head: ['ID', 'Severity', 'Summary'],
      colWidths: [30, 10, 60],
    });

    for (const vuln of vulnerabilities) {
      let sevColor = chalk.green;
      if (vuln.severity === 'High') sevColor = chalk.red.bold;
      else if (vuln.severity === 'Medium') sevColor = chalk.yellow.bold;

      table.push([vuln.id, sevColor(vuln.severity), vuln.summary]);
    }

    console.log(table.toString());
  }
}
