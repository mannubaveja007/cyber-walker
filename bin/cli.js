#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { scanCommand } from '../src/commands/scan.js';
import { reportCommand } from '../src/commands/report.js';

const program = new Command();

program
  .name('walker')
  .description('Cybersecurity project walker CLI')
  .version('0.1.0');

program
  .command('scan')
  .description('Scan project for basic vulnerabilities')
  .argument('[path]', 'path to scan', '.')
  .action(scanCommand);

program
  .command('report')
  .description('Show last scan report')
  .action(reportCommand);

program.parse();
