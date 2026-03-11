import readline from 'readline';
kimport chalk from 'chalk';
import ora from 'ora';
import cliProgress from 'cli-progress';
import Table from 'cli-table3';
import glob from 'fast-glob';
import fs from 'fs';
import { owaspRules } from '../utils/owaspRules.js';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });


const HACKER_BANNER = `
░█▀▀█ ░█─░█ ░█▀▀▀ ░█▀▀█ ░█▀▀█ ░█▀▄▀█ ░█▀▀█ 
░█▄▄▀ ░█▀▀█ ░█▀▀▀ ░█─── ░█▄▄▀ ░█░█░█ ░█─── 
░█─░█ ░█─░█ ░█▄▄▄ ░█▄▄█ ░█─░█ ░█──░█ ░█▄▄█

░▒▓  Cyber-Walker : Hack the Bad Developer  ▓▒░
─────────────────────────────────────────
`;


async function printAnimatedBanner(banner, delay = 3) {
    for (const char of banner) {
      process.stdout.write(chalk.cyan(char));
      await new Promise(r => setTimeout(r, delay));
    }
    process.stdout.write('\n');
  }

  
// Multi-turn conversation history
let history = [];

// ----------------------------
// Gemini AI interaction
// ----------------------------
async function interpretQuery(input, systemPrompt = '') {
  // push system prompt once if provided
  if (systemPrompt) history.push({ role: 'system', content: systemPrompt });
  history.push({ role: 'user', content: input });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        parts: [
          {
            text: history.map(h => `${h.role}: ${h.content}`).join('\n')
          }
        ]
      }
    ]
  });

  const reply = response.text;
  history.push({ role: 'assistant', content: reply });

  return reply;
}

// ----------------------------
// Scan files recursively with spinner & progress bar
// ----------------------------
async function scanFiles(keyword = '', patterns = ['**/*.java', '**/*.js', '**/pom.xml', '**/package.json']) {
  const files = await glob(patterns, { ignore: ['node_modules/**', '.git/**'] });
  const results = [];

  const progress = new cliProgress.SingleBar({
    format: 'Scanning [{bar}] {percentage}% | {value}/{total} files | Current: {file}',
    barCompleteChar: '\u2588',
    barIncompleteChar: '\u2591',
    hideCursor: true
  });

  progress.start(files.length, 0, { file: '' });

  const lowerKeyword = (keyword || '').toLowerCase().trim();

  for (const file of files) {
    progress.update({ file });
    const spinner = ora(`Scanning ${chalk.cyan(file)}`).start();

    let content = '';
    try {
      content = fs.readFileSync(file, 'utf-8');
    } catch (e) {
      spinner.fail(`Could not read ${file}`);
      progress.increment();
      continue;
    }

    const vulnerabilities = [];

    // For each rule, decide if it applies for the current keyword (if any),
    // and gather matched snippets + line numbers
    for (const rule of owaspRules) {
      const ruleApplies = !lowerKeyword
        || (rule.keywords && rule.keywords.some(k => lowerKeyword.includes(k.toLowerCase()) || k.toLowerCase().includes(lowerKeyword)));

      if (!ruleApplies) continue;

      // Use case-insensitive global search to find matches and context lines
      const re = new RegExp(rule.pattern.source, 'gi');
      let match;
      while ((match = re.exec(content)) !== null) {
        const idx = match.index;
        const lineNumber = content.slice(0, idx).split('\n').length;
        const lines = content.split('\n');
        const snippet = (lines[lineNumber - 1] || '').trim().slice(0, 250); // truncate snippet
        vulnerabilities.push({
          id: rule.id,
          severity: rule.severity || 'Medium',
          summary: rule.description,
          line: lineNumber,
          snippet
        });

        // prevent infinite loops for zero-length matches
        if (match.index === re.lastIndex) re.lastIndex++;
      }
    }

    results.push({ file, vulnerabilities });
    spinner.succeed(`Scanned ${chalk.green(file)}`);
    progress.increment();
  }

  progress.stop();
  return results;
}

// ----------------------------
// Print scan results beautifully
// ----------------------------
function printScanResults(scanResults) {
  let totalFindings = 0;

  for (const { file, vulnerabilities } of scanResults) {
    console.log(chalk.blue.bold(`\nFile: ${file}`));
    if (!vulnerabilities || vulnerabilities.length === 0) {
      console.log(chalk.green('  ✅ No vulnerabilities found'));
      continue;
    }

    totalFindings += vulnerabilities.length;

    const table = new Table({
      head: ['Line', 'ID', 'Severity', 'Snippet'],
      colWidths: [8, 28, 12, 70],
      wordWrap: true
    });

    for (const vuln of vulnerabilities) {
      let sevColor = chalk.green;
      if ((vuln.severity || '').toLowerCase() === 'high' || (vuln.severity || '').toLowerCase() === 'critical') sevColor = chalk.red.bold;
      else if ((vuln.severity || '').toLowerCase() === 'medium') sevColor = chalk.yellow.bold;

      table.push([vuln.line, vuln.id, sevColor(vuln.severity), vuln.snippet || '-']);
    }

    console.log(table.toString());
  }

  if (totalFindings === 0) {
    console.log(chalk.green.bold('\nScan complete — no OWASP Top 10 issues detected (based on current rules).'));
  } else {
    console.log(chalk.red.bold(`\nScan complete — ${totalFindings} finding(s) detected.`));
  }
}

// ----------------------------
// Main AI CLI command
// ----------------------------
export default async function aiCommand() {
  // show banner once on entry
  await printAnimatedBanner(HACKER_BANNER, 3);
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '🧠 cyber-walker> ',
  });

  console.log(chalk.blue('🤖 Cyber-Walker AI Mode — type "exit" to quit'));
  rl.prompt();

  rl.on('line', async (line) => {
    const raw = line.trim();
    if (!raw) {
      rl.prompt();
      return;
    }
    if (raw.toLowerCase() === 'exit') return rl.close();

    // Accept natural language: if starts with "scan" use rest as keyword,
    // otherwise if input contains 'scan' as first word anywhere, handle same.
    let spinner = ora('Processing...').start();
    try {
      const lower = raw.toLowerCase();
      if (lower.startsWith('scan') || lower.startsWith('scan ')) {
        // everything after the first 'scan' word
        const after = raw.slice(raw.toLowerCase().indexOf('scan') + 4).trim();
        const keyword = after; // may be empty => scan everything

        // show a dope banner for scan start
await printAnimatedBanner('▶ Starting scan — live feed:\n', 2);
        spinner.text = `Scanning project for OWASP Top 10 vulnerabilities${keyword ? ` matching "${keyword}"` : ''}...`;

        // run scan, returns matches with snippet + line
        const scanResults = await scanFiles(keyword);

        spinner.stop();

        // print results nicely
        printScanResults(scanResults);

        // build a concise AI prompt that includes findings (not full file contents)
        // limit to first N findings to avoid huge prompts
        const findings = [];
        for (const item of scanResults) {
          for (const v of item.vulnerabilities || []) {
            findings.push({
              file: item.file,
              id: v.id,
              severity: v.severity,
              line: v.line,
              snippet: v.snippet
            });
          }
        }

        const systemPrompt = `You are a cybersecurity assistant. Given scan findings (OWASP Top 10 rules), produce a short actionable report grouped by file. For each finding include: summary, impact, and a concise remediation (one or two steps). If findings are many, prioritize Critical / High first.`;
        const userPrompt = `Scan keyword: "${keyword || 'ALL'}"\nFindings:\n${JSON.stringify(findings.slice(0, 200), null, 2)}\n\nIf no findings, summarize next recommended checks the user can run.`;

        const aiSummary = await interpretQuery(userPrompt, systemPrompt);

        console.log(chalk.yellow.bold('\n=== AI Security Report ===\n'));
        console.log(aiSummary);
        console.log(chalk.yellow.bold('\n=========================\n'));
      } else {
        // Any other chat-like prompt — pass directly to AI (with history)
        spinner.stop();
        const aiReply = await interpretQuery(raw, `You are a cybersecurity assistant. Answer concisely.`);
        console.log(chalk.green(aiReply));
      }
    } catch (err) {
      spinner.stop();
      console.error(chalk.red('❌ Error:'), err && err.message ? err.message : err);
    } finally {
      rl.prompt();
    }
  });
}
