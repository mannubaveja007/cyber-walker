import fs from 'fs';
import chalk from 'chalk';

export function reportCommand() {
  if (!fs.existsSync('.walker-report.json')) {
    console.log(chalk.yellow('⚠️  No report found. Run `walker scan` first.'));
    return;
  }

  const report = JSON.parse(fs.readFileSync('.walker-report.json', 'utf-8'));
  console.log(chalk.cyan(`📄 Showing ${report.length} findings from last scan:`));
  for (const r of report) {
    console.log(
      `${chalk.yellow(r.file)}:${chalk.magenta(r.line)} - [${chalk.red(r.severity)}] ${chalk.white(r.message)}`
    );
  }
}
