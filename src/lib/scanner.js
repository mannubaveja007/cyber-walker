import fs from 'fs/promises';
import path from 'path';
import { glob } from 'glob';
import cliProgress from 'cli-progress';
import chalk from 'chalk';
import config from '../core/config.js';
import logger from '../core/logger.js';
import { securityRules, getRulesByKeyword } from '../utils/rules.js';

export class SecurityScanner {
  constructor(options = {}) {
    this.options = {
      patterns: options.patterns || config.get('scanPatterns'),
      ignore: options.ignore || config.get('ignorePatterns'),
      keyword: options.keyword || '',
      verbose: options.verbose || config.get('verbose')
    };
    this.results = [];
    this.stats = {
      filesScanned: 0,
      vulnerabilitiesFound: 0,
      criticalCount: 0,
      highCount: 0,
      mediumCount: 0,
      lowCount: 0
    };
  }

  /**
   * Find files matching patterns
   */
  async findFiles(basePath = '.') {
    const allFiles = [];

    for (const pattern of this.options.patterns) {
      const fullPattern = path.join(basePath, pattern);
      const files = await glob(fullPattern, {
        ignore: this.options.ignore,
        nodir: true,
        absolute: true
      });
      allFiles.push(...files);
    }

    // Remove duplicates
    return [...new Set(allFiles)];
  }

  /**
   * Scan a single file for vulnerabilities
   */
  async scanFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const vulnerabilities = [];

      // Filter rules by keyword if provided
      const rulesToApply = this.options.keyword
        ? getRulesByKeyword(this.options.keyword)
        : securityRules;

      for (const rule of rulesToApply) {
        // Reset regex lastIndex
        const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
        let match;

        while ((match = regex.exec(content)) !== null) {
          const matchIndex = match.index;
          const lineNumber = content.slice(0, matchIndex).split('\n').length;
          const lines = content.split('\n');
          const line = lines[lineNumber - 1] || '';

          // Get context lines
          const contextBefore = lines[Math.max(0, lineNumber - 2)] || '';
          const contextAfter = lines[Math.min(lines.length - 1, lineNumber)] || '';

          vulnerabilities.push({
            id: rule.id,
            category: rule.category,
            severity: rule.severity,
            description: rule.description,
            recommendation: rule.recommendation,
            line: lineNumber,
            column: matchIndex - content.lastIndexOf('\n', matchIndex),
            snippet: line.trim().slice(0, 100),
            context: {
              before: contextBefore.trim(),
              match: line.trim(),
              after: contextAfter.trim()
            },
            match: match[0]
          });

          // Update stats
          this.stats.vulnerabilitiesFound++;
          const sevLower = rule.severity.toLowerCase();
          if (sevLower === 'critical') this.stats.criticalCount++;
          else if (sevLower === 'high') this.stats.highCount++;
          else if (sevLower === 'medium') this.stats.mediumCount++;
          else if (sevLower === 'low') this.stats.lowCount++;

          // Prevent infinite loops
          if (match.index === regex.lastIndex) {
            regex.lastIndex++;
          }
        }
      }

      return vulnerabilities;
    } catch (error) {
      logger.debug(`Failed to scan ${filePath}: ${error.message}`);
      return [];
    }
  }

  /**
   * Scan all files in a directory
   */
  async scan(basePath = '.') {
    try {
      logger.info(`Starting security scan in ${chalk.cyan(path.resolve(basePath))}`);

      // Find files
      const files = await this.findFiles(basePath);

      if (files.length === 0) {
        logger.warn('No files found matching the specified patterns');
        return this.results;
      }

      logger.info(`Found ${chalk.cyan(files.length)} files to scan`);
      logger.newline();

      // Create progress bar
      const progressBar = new cliProgress.SingleBar({
        format: `Scanning ${chalk.cyan('{bar}')} {percentage}% | {value}/{total} files | {filename}`,
        barCompleteChar: '\u2588',
        barIncompleteChar: '\u2591',
        hideCursor: true,
        clearOnComplete: false,
        stopOnComplete: true
      });

      progressBar.start(files.length, 0, { filename: '' });

      // Scan files
      for (const file of files) {
        const relativePath = path.relative(basePath, file);
        progressBar.update({ filename: chalk.gray(relativePath) });

        const vulnerabilities = await this.scanFile(file);
        this.stats.filesScanned++;

        if (vulnerabilities.length > 0) {
          this.results.push({
            file: relativePath,
            absolutePath: file,
            vulnerabilities
          });
        }

        progressBar.increment();
      }

      progressBar.stop();
      logger.newline();

      return this.results;
    } catch (error) {
      logger.error('Scan failed:', error.message);
      throw error;
    }
  }

  /**
   * Get scan statistics
   */
  getStats() {
    return { ...this.stats };
  }

  /**
   * Get scan results
   */
  getResults() {
    return [...this.results];
  }

  /**
   * Export results to JSON
   */
  async exportJSON(outputPath) {
    const data = {
      timestamp: new Date().toISOString(),
      stats: this.stats,
      results: this.results
    };

    await fs.writeFile(outputPath, JSON.stringify(data, null, 2), 'utf-8');
    return outputPath;
  }

  /**
   * Export results to Markdown
   */
  async exportMarkdown(outputPath) {
    let markdown = '# Security Scan Report\n\n';
    markdown += `**Generated:** ${new Date().toLocaleString()}\n\n`;

    // Stats
    markdown += '## Summary\n\n';
    markdown += `- **Files Scanned:** ${this.stats.filesScanned}\n`;
    markdown += `- **Vulnerabilities Found:** ${this.stats.vulnerabilitiesFound}\n`;
    markdown += `  - Critical: ${this.stats.criticalCount}\n`;
    markdown += `  - High: ${this.stats.highCount}\n`;
    markdown += `  - Medium: ${this.stats.mediumCount}\n`;
    markdown += `  - Low: ${this.stats.lowCount}\n\n`;

    // Findings
    markdown += '## Findings\n\n';

    for (const result of this.results) {
      markdown += `### ${result.file}\n\n`;

      for (const vuln of result.vulnerabilities) {
        markdown += `#### ${vuln.id} - ${vuln.description}\n\n`;
        markdown += `- **Severity:** ${vuln.severity}\n`;
        markdown += `- **Category:** ${vuln.category}\n`;
        markdown += `- **Location:** Line ${vuln.line}\n`;
        markdown += `- **Recommendation:** ${vuln.recommendation}\n\n`;
        markdown += '```\n';
        markdown += vuln.snippet + '\n';
        markdown += '```\n\n';
      }
    }

    await fs.writeFile(outputPath, markdown, 'utf-8');
    return outputPath;
  }
}

export default SecurityScanner;
