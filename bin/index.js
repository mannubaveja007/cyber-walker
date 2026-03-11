#!/usr/bin/env node
import { Command } from 'commander';
import scan from '../src/commands/scan.js';
import aiCommand from '../src/commands/ai.js';
const program = new Command();

program
  .command('ai')
  .description('Start interactive AI cybersecurity assistant')
  .action(aiCommand);


program
  .name('cyber-walker')
  .description('🧭 Cybersecurity vulnerability walker CLI')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan dependencies for vulnerabilities')
  .option('-f, --file <path>', 'Path to package.json', './package.json')
  .action(scan);

program.parse(process.argv);
