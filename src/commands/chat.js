import readline from 'readline';
import chalk from 'chalk';
import logger from '../core/logger.js';
import gemini from '../lib/gemini.js';
import config from '../core/config.js';
import SecurityScanner from '../lib/scanner.js';

const WELCOME_BANNER = `
${chalk.cyan.bold('╔═══════════════════════════════════════════════════════╗')}
${chalk.cyan.bold('║')}     ${chalk.bold.white('🛡️  Cyber-Walker Security Assistant')}          ${chalk.cyan.bold('║')}
${chalk.cyan.bold('║')}     ${chalk.gray('AI-Powered Vulnerability Analysis')}            ${chalk.cyan.bold('║')}
${chalk.cyan.bold('╚═══════════════════════════════════════════════════════╝')}

${chalk.gray('Commands:')}
  ${chalk.cyan('scan [keyword]')}     - Scan project for vulnerabilities
  ${chalk.cyan('analyze')}            - Get AI analysis of last scan
  ${chalk.cyan('clear')}              - Clear conversation history
  ${chalk.cyan('help')}               - Show this help message
  ${chalk.cyan('exit')}               - Exit the assistant

${chalk.gray('Or just chat naturally about security topics!')}
`;

const SYSTEM_PROMPT = `You are a cybersecurity expert assistant specializing in code security and vulnerability analysis.

Your role:
- Analyze code vulnerabilities and security issues
- Provide clear, actionable remediation advice
- Explain security concepts in an accessible way
- Prioritize findings by severity and impact
- Reference OWASP Top 10 and industry best practices

Communication style:
- Be concise but thorough
- Use bullet points for clarity
- Highlight critical issues prominently
- Provide code examples when helpful
- Be professional but approachable`;

class SecurityAssistant {
  constructor() {
    this.rl = null;
    this.lastScanResults = null;
    this.isProcessing = false;
  }

  /**
   * Display welcome banner
   */
  showWelcome() {
    console.clear();
    console.log(WELCOME_BANNER);
    console.log();
  }

  /**
   * Show help message
   */
  showHelp() {
    console.log(WELCOME_BANNER);
  }

  /**
   * Handle scan command
   */
  async handleScan(keyword = '') {
    try {
      logger.info(`Scanning for vulnerabilities${keyword ? ` matching "${keyword}"` : ''}...`);
      logger.newline();

      const scanner = new SecurityScanner({ keyword });
      const results = await scanner.scan('.');
      const stats = scanner.getStats();

      this.lastScanResults = { results, stats };

      // Brief summary
      logger.newline();
      logger.info(`Scan complete: ${chalk.cyan(stats.vulnerabilitiesFound)} issues found`);

      if (stats.vulnerabilitiesFound > 0) {
        console.log(`  ${chalk.red.bold(stats.criticalCount)} Critical, ${chalk.red(stats.highCount)} High, ${chalk.yellow(stats.mediumCount)} Medium, ${chalk.blue(stats.lowCount)} Low`);
        logger.newline();
        logger.info(`Type ${chalk.cyan('analyze')} for AI analysis of these findings`);
      }
    } catch (error) {
      logger.error('Scan failed:', error.message);
    }
  }

  /**
   * Handle analyze command
   */
  async handleAnalyze() {
    if (!this.lastScanResults || this.lastScanResults.stats.vulnerabilitiesFound === 0) {
      logger.warn('No scan results to analyze. Run a scan first with: scan');
      return;
    }

    const { results, stats } = this.lastScanResults;

    // Build findings summary for AI
    const findings = [];
    for (const result of results) {
      for (const vuln of result.vulnerabilities) {
        findings.push({
          file: result.file,
          line: vuln.line,
          severity: vuln.severity,
          id: vuln.id,
          category: vuln.category,
          description: vuln.description,
          snippet: vuln.snippet
        });
      }
    }

    // Limit findings to avoid token limits
    const limitedFindings = findings.slice(0, 50);

    const prompt = `Analyze these security scan findings and provide a prioritized security report:

**Scan Statistics:**
- Total vulnerabilities: ${stats.vulnerabilitiesFound}
- Critical: ${stats.criticalCount}, High: ${stats.highCount}, Medium: ${stats.mediumCount}, Low: ${stats.lowCount}

**Findings:**
${JSON.stringify(limitedFindings, null, 2)}

Please provide:
1. Executive summary of the security posture
2. Top 3-5 most critical issues that need immediate attention
3. Recommended remediation priorities
4. Any patterns or systemic issues you notice`;

    logger.newline();
    logger.section('AI Security Analysis');
    logger.newline();

    await this.streamResponse(prompt);
  }

  /**
   * Stream AI response with real-time output
   */
  async streamResponse(prompt, systemPrompt = SYSTEM_PROMPT) {
    try {
      process.stdout.write(chalk.white(''));

      let buffer = '';
      const stream = gemini.generateContent(prompt, {
        stream: true,
        systemPrompt
      });

      for await (const chunk of stream) {
        buffer += chunk;
        process.stdout.write(chalk.white(chunk));
      }

      console.log('\n');
    } catch (error) {
      logger.error('AI request failed:', error.message);
    }
  }

  /**
   * Handle user input
   */
  async handleInput(input) {
    const trimmed = input.trim();

    if (!trimmed) {
      return;
    }

    const lower = trimmed.toLowerCase();

    // Handle commands
    if (lower === 'exit' || lower === 'quit') {
      logger.info('Goodbye! Stay secure! 🛡️');
      process.exit(0);
    }

    if (lower === 'help') {
      this.showHelp();
      return;
    }

    if (lower === 'clear') {
      gemini.clearHistory();
      console.clear();
      this.showWelcome();
      logger.success('Conversation history cleared');
      return;
    }

    if (lower.startsWith('scan')) {
      const keyword = trimmed.slice(4).trim();
      await this.handleScan(keyword);
      return;
    }

    if (lower === 'analyze') {
      await this.handleAnalyze();
      return;
    }

    // Regular chat
    logger.newline();
    await this.streamResponse(trimmed);
  }

  /**
   * Start the interactive assistant
   */
  start() {
    // Check API key
    try {
      config.validateApiKey();
    } catch (error) {
      logger.error(error.message);
      process.exit(1);
    }

    // Initialize Gemini
    if (!gemini.initialize()) {
      logger.error('Failed to initialize AI client');
      process.exit(1);
    }

    // Show welcome
    this.showWelcome();

    // Create readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: chalk.cyan('cyber-walker> ')
    });

    this.rl.prompt();

    // Handle input
    this.rl.on('line', async (line) => {
      if (this.isProcessing) {
        return;
      }

      this.isProcessing = true;

      try {
        await this.handleInput(line);
      } catch (error) {
        logger.error('Error:', error.message);
      }

      this.isProcessing = false;
      logger.newline();
      this.rl.prompt();
    });

    // Handle close
    this.rl.on('close', () => {
      logger.info('\nGoodbye! Stay secure! 🛡️');
      process.exit(0);
    });

    // Handle Ctrl+C
    process.on('SIGINT', () => {
      if (this.isProcessing) {
        logger.warn('\nInterrupted. Press Ctrl+C again to exit.');
        this.isProcessing = false;
        this.rl.prompt();
      } else {
        this.rl.close();
      }
    });
  }
}

/**
 * Main chat command entry point
 */
export default function chatCommand() {
  const assistant = new SecurityAssistant();
  assistant.start();
}
