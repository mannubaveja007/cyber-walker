import chalk from 'chalk';

/**
 * ASCII Art Banner for Cyber-Walker
 */
export const asciiArt = `
   ██████╗██╗   ██╗██████╗ ███████╗██████╗
  ██╔════╝╚██╗ ██╔╝██╔══██╗██╔════╝██╔══██╗
  ██║      ╚████╔╝ ██████╔╝█████╗  ██████╔╝
  ██║       ╚██╔╝  ██╔══██╗██╔══╝  ██╔══██╗
  ╚██████╗   ██║   ██████╔╝███████╗██║  ██║
   ╚═════╝   ╚═╝   ╚═════╝ ╚══════╝╚═╝  ╚═╝

 ██╗    ██╗ █████╗ ██╗     ██╗  ██╗███████╗██████╗
 ██║    ██║██╔══██╗██║     ██║ ██╔╝██╔════╝██╔══██╗
 ██║ █╗ ██║███████║██║     █████╔╝ █████╗  ██████╔╝
 ██║███╗██║██╔══██║██║     ██╔═██╗ ██╔══╝  ██╔══██╗
 ╚███╔███╔╝██║  ██║███████╗██║  ██╗███████╗██║  ██║
  ╚══╝╚══╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝
`;

/**
 * Compact version for smaller terminals
 */
export const asciiArtCompact = `
   _____ __  __ ___  __________     _       _____   __ ___ ____
  / ___/ \\ \\/ /|  _ \\| ____| __\\   | |     / / _ \\ / /| __|  _ \\
 | |    \\   / | |_) |  _| |  _/    | |   /| | |_| |\\ \\|  _| |_) |
 | |___  | |  |  _ <| |___| |___   | |/\\| | |  _  |  | |___|  _ <
  \\____| |_|  |_| \\_\\_____|_____|  |__/\\_\\_\\_| |_| _||_____|_| \\_\\
`;

/**
 * Security-themed quotes
 */
export const securityQuotes = [
  "Security is not a product, but a process. - Bruce Schneier",
  "The only truly secure system is one that is powered off. - Gene Spafford",
  "In cybersecurity, the enemy is innovation. - Josh Corman",
  "Trust, but verify. - Russian Proverb",
  "Hackers are breaking the systems for profit. - Kevin Mitnick",
  "Security is always excessive until it's not enough. - Robbie Sinclair",
  "The price of freedom is eternal vigilance. - Thomas Jefferson",
  "Better safe than sorry.",
  "Prevention is better than cure.",
  "Code with security in mind, not as an afterthought."
];

/**
 * Helpful security tips
 */
export const securityTips = [
  "Always validate and sanitize user inputs",
  "Use parameterized queries to prevent SQL injection",
  "Keep your dependencies up to date",
  "Never commit sensitive credentials to version control",
  "Implement proper error handling and logging",
  "Use HTTPS everywhere, especially in production",
  "Follow the principle of least privilege",
  "Regular security audits prevent future headaches",
  "Hash passwords with bcrypt, never store plain text",
  "Enable 2FA wherever possible"
];

/**
 * Get a random item from an array
 */
function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Apply gradient colors to text (simulated with chalk)
 */
function applyGradient(text, colors) {
  const lines = text.split('\n');
  const coloredLines = lines.map((line, index) => {
    const colorIndex = Math.floor((index / lines.length) * colors.length);
    const color = colors[Math.min(colorIndex, colors.length - 1)];
    return chalk[color](line);
  });
  return coloredLines.join('\n');
}

/**
 * Create animated typing effect (simulated)
 */
export async function typeEffect(text, color = 'cyan', delay = 30) {
  return new Promise((resolve) => {
    let output = '';
    let index = 0;

    const interval = setInterval(() => {
      if (index < text.length) {
        output += text[index];
        process.stdout.write('\r' + chalk[color](output));
        index++;
      } else {
        clearInterval(interval);
        console.log(); // New line
        resolve();
      }
    }, delay);
  });
}

/**
 * Display awesome startup banner
 */
export async function showStartupBanner(options = {}) {
  const {
    showQuote = true,
    showTip = true,
    animated = true,
    version = '2.0.0'
  } = options;

  console.clear();

  // ASCII Art with gradient
  const gradientArt = applyGradient(asciiArt, ['cyan', 'blue', 'magenta', 'blue', 'cyan']);
  console.log(gradientArt);

  // Tagline
  console.log(chalk.gray.bold('        AI-Powered Cybersecurity Vulnerability Scanner'));
  console.log();

  // Version and Credits
  console.log(chalk.gray('        ') + chalk.cyan('━'.repeat(60)));
  console.log(
    chalk.gray('        ') +
    chalk.white('Version: ') + chalk.cyan.bold(version) +
    chalk.gray('  │  ') +
    chalk.white('Developed by: ') + chalk.yellow.bold('mannubaveja007')
  );
  console.log(chalk.gray('        ') + chalk.cyan('━'.repeat(60)));
  console.log();

  // Random security quote
  if (showQuote) {
    const quote = getRandomItem(securityQuotes);
    const maxWidth = 60;
    const quoteParts = wrapText(quote, maxWidth);

    console.log(chalk.gray('        ') + chalk.italic.gray('💬  ') + chalk.italic.gray(quoteParts[0]));
    for (let i = 1; i < quoteParts.length; i++) {
      console.log(chalk.gray('           ') + chalk.italic.gray(quoteParts[i]));
    }
    console.log();
  }

  // Security tip
  if (showTip) {
    const tip = getRandomItem(securityTips);
    console.log(chalk.gray('        ') + chalk.yellow('💡 Tip: ') + chalk.white(tip));
    console.log();
  }

  // Loading animation
  if (animated) {
    await animateLoading();
  }
}

/**
 * Wrap text to specified width
 */
function wrapText(text, width) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    if ((currentLine + word).length <= width) {
      currentLine += (currentLine ? ' ' : '') + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);

  return lines;
}

/**
 * Animated loading sequence
 */
async function animateLoading() {
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  const messages = [
    'Initializing security modules',
    'Loading vulnerability patterns',
    'Configuring AI engine',
    'Ready to scan'
  ];

  for (const msg of messages) {
    await animateSpinner(frames, chalk.cyan(msg), 500);
  }
}

/**
 * Spinner animation
 */
function animateSpinner(frames, message, duration) {
  return new Promise((resolve) => {
    let i = 0;
    const interval = setInterval(() => {
      process.stdout.write(`\r        ${chalk.cyan(frames[i])} ${message}`);
      i = (i + 1) % frames.length;
    }, 80);

    setTimeout(() => {
      clearInterval(interval);
      process.stdout.write(`\r        ${chalk.green('✓')} ${message}\n`);
      resolve();
    }, duration);
  });
}

/**
 * Success banner after scan completion
 */
export function showSuccessBanner(stats) {
  console.log();
  console.log(chalk.green('        ╔═══════════════════════════════════════════════════════╗'));
  console.log(chalk.green('        ║') + chalk.white.bold('          🎉  SCAN COMPLETED SUCCESSFULLY  🎉          ') + chalk.green('║'));
  console.log(chalk.green('        ╚═══════════════════════════════════════════════════════╝'));
  console.log();

  if (stats) {
    console.log(chalk.white.bold('        Summary:'));
    console.log(chalk.gray('        ├─ ') + chalk.white('Files Scanned: ') + chalk.cyan.bold(stats.filesScanned || 0));
    console.log(chalk.gray('        ├─ ') + chalk.white('Vulnerabilities: ') + chalk[stats.vulnerabilitiesFound > 0 ? 'red' : 'green'].bold(stats.vulnerabilitiesFound || 0));

    if (stats.critical > 0) {
      console.log(chalk.gray('        │  ├─ ') + chalk.red('Critical: ') + chalk.red.bold(stats.critical));
    }
    if (stats.high > 0) {
      console.log(chalk.gray('        │  ├─ ') + chalk.red('High: ') + chalk.red.bold(stats.high));
    }
    if (stats.medium > 0) {
      console.log(chalk.gray('        │  ├─ ') + chalk.yellow('Medium: ') + chalk.yellow.bold(stats.medium));
    }
    if (stats.low > 0) {
      console.log(chalk.gray('        │  └─ ') + chalk.blue('Low: ') + chalk.blue.bold(stats.low));
    }
    console.log();
  }
}

/**
 * Error banner
 */
export function showErrorBanner(error) {
  console.log();
  console.log(chalk.red('        ╔═══════════════════════════════════════════════════════╗'));
  console.log(chalk.red('        ║') + chalk.white.bold('                  ⚠️  ERROR  ⚠️                        ') + chalk.red('║'));
  console.log(chalk.red('        ╚═══════════════════════════════════════════════════════╝'));
  console.log();
  console.log(chalk.gray('        ') + chalk.red(error));
  console.log();
}

/**
 * Progress bar with custom styling
 */
export function createStyledProgressBar() {
  return {
    format: chalk.cyan('    {bar}') + ' {percentage}% | {value}/{total} files | {status}',
    barCompleteChar: '█',
    barIncompleteChar: '░',
    hideCursor: true,
    clearOnComplete: false,
    stopOnComplete: true
  };
}

/**
 * Show command help banner
 */
export function showCommandHelp(command) {
  console.log();
  console.log(chalk.cyan.bold('    ═══════════════════════════════════════════════════════'));
  console.log(chalk.cyan.bold(`    ⚡  ${command.toUpperCase()} COMMAND`));
  console.log(chalk.cyan.bold('    ═══════════════════════════════════════════════════════'));
  console.log();
}

/**
 * Celebration animation for zero vulnerabilities
 */
export function showCelebration() {
  const celebrations = [
    '🎊 🎉 🎊 🎉 🎊',
    '✨ ⭐ ✨ ⭐ ✨',
    '🛡️  💯 🛡️  💯 🛡️',
    '🔒 ✅ 🔒 ✅ 🔒'
  ];

  console.log();
  console.log(chalk.green.bold('        ' + getRandomItem(celebrations)));
  console.log(chalk.green.bold('        NO VULNERABILITIES FOUND! CODE IS SECURE! 🚀'));
  console.log(chalk.green.bold('        ' + getRandomItem(celebrations)));
  console.log();
}

/**
 * Box around important messages
 */
export function showBox(title, content, color = 'cyan') {
  const maxWidth = 60;
  const titleLine = `  ${title}  `;
  const topBorder = '╔' + '═'.repeat(maxWidth) + '╗';
  const bottomBorder = '╚' + '═'.repeat(maxWidth) + '╝';

  console.log();
  console.log(chalk[color]('        ' + topBorder));
  console.log(chalk[color]('        ║') + chalk.white.bold(titleLine.padEnd(maxWidth)) + chalk[color]('║'));
  console.log(chalk[color]('        ╠' + '═'.repeat(maxWidth) + '╣'));

  const lines = Array.isArray(content) ? content : [content];
  lines.forEach(line => {
    console.log(chalk[color]('        ║ ') + chalk.white(line.padEnd(maxWidth - 2)) + chalk[color](' ║'));
  });

  console.log(chalk[color]('        ' + bottomBorder));
  console.log();
}
