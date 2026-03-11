import chalk from 'chalk';
import ora from 'ora';

class Logger {
  constructor() {
    this.verbose = false;
    this.spinner = null;
  }

  setVerbose(verbose) {
    this.verbose = verbose;
  }

  /**
   * Info message
   */
  info(message, ...args) {
    console.log(chalk.blue('ℹ'), message, ...args);
  }

  /**
   * Success message
   */
  success(message, ...args) {
    console.log(chalk.green('✔'), message, ...args);
  }

  /**
   * Warning message
   */
  warn(message, ...args) {
    console.log(chalk.yellow('⚠'), message, ...args);
  }

  /**
   * Error message
   */
  error(message, ...args) {
    console.error(chalk.red('✖'), message, ...args);
  }

  /**
   * Debug message (only shown in verbose mode)
   */
  debug(message, ...args) {
    if (this.verbose) {
      console.log(chalk.gray('⋮'), chalk.gray(message), ...args);
    }
  }

  /**
   * Create a spinner
   */
  startSpinner(text) {
    this.spinner = ora({
      text,
      color: 'cyan'
    }).start();
    return this.spinner;
  }

  /**
   * Update spinner text
   */
  updateSpinner(text) {
    if (this.spinner) {
      this.spinner.text = text;
    }
  }

  /**
   * Stop spinner with success
   */
  succeedSpinner(text) {
    if (this.spinner) {
      this.spinner.succeed(text);
      this.spinner = null;
    }
  }

  /**
   * Stop spinner with failure
   */
  failSpinner(text) {
    if (this.spinner) {
      this.spinner.fail(text);
      this.spinner = null;
    }
  }

  /**
   * Stop spinner
   */
  stopSpinner() {
    if (this.spinner) {
      this.spinner.stop();
      this.spinner = null;
    }
  }

  /**
   * Print a divider
   */
  divider(char = '─', length = 50) {
    console.log(chalk.gray(char.repeat(length)));
  }

  /**
   * Print a section header
   */
  section(title) {
    console.log();
    console.log(chalk.bold.cyan(`▶ ${title}`));
    this.divider();
  }

  /**
   * Print blank line
   */
  newline() {
    console.log();
  }

  /**
   * Print formatted table-like data
   */
  table(headers, rows) {
    // Simple table formatting without external dependency
    const columnWidths = headers.map((h, i) =>
      Math.max(h.length, ...rows.map(r => String(r[i] || '').length))
    );

    const formatRow = (row, color = chalk.white) => {
      return row.map((cell, i) =>
        color(String(cell).padEnd(columnWidths[i]))
      ).join('  ');
    };

    console.log(formatRow(headers, chalk.bold.cyan));
    console.log(chalk.gray('─'.repeat(columnWidths.reduce((a, b) => a + b + 2, 0))));
    rows.forEach(row => console.log(formatRow(row)));
  }
}

export default new Logger();
