import chalk from 'chalk';
import config from '../core/config.js';
import logger from '../core/logger.js';

/**
 * Show current configuration
 */
export function showConfig() {
  logger.section('Current Configuration');

  const conf = config.getAll();
  const rows = Object.entries(conf).map(([key, value]) => {
    let displayValue = value;

    // Mask API key
    if (key === 'apiKey' && value) {
      displayValue = value.slice(0, 8) + '...' + value.slice(-4);
    }

    // Format arrays
    if (Array.isArray(value)) {
      displayValue = value.join(', ');
    }

    return [chalk.cyan(key), String(displayValue)];
  });

  rows.forEach(([key, value]) => {
    console.log(`  ${key}: ${chalk.white(value)}`);
  });

  logger.newline();
  logger.info(`Config file: ${chalk.gray(config.getConfigPath())}`);
}

/**
 * Get a specific config value
 */
export function getConfigValue(key) {
  const value = config.get(key);

  if (value === undefined) {
    logger.error(`Configuration key "${key}" not found`);
    process.exit(1);
  }

  // Mask API key
  if (key === 'apiKey' && value) {
    console.log(value.slice(0, 8) + '...' + value.slice(-4));
  } else if (Array.isArray(value)) {
    console.log(value.join('\n'));
  } else {
    console.log(value);
  }
}

/**
 * Set a config value
 */
export function setConfigValue(key, value) {
  const conf = config.getAll();

  if (!(key in conf)) {
    logger.error(`Unknown configuration key: ${key}`);
    logger.info('Available keys:', Object.keys(conf).join(', '));
    process.exit(1);
  }

  // Parse value based on existing type
  let parsedValue = value;
  const currentValue = conf[key];

  if (typeof currentValue === 'boolean') {
    parsedValue = value === 'true' || value === '1';
  } else if (typeof currentValue === 'number') {
    parsedValue = parseFloat(value);
  } else if (Array.isArray(currentValue)) {
    parsedValue = value.split(',').map(v => v.trim());
  }

  const success = config.set(key, parsedValue);

  if (success) {
    logger.success(`Configuration updated: ${chalk.cyan(key)} = ${chalk.white(parsedValue)}`);
  } else {
    logger.error('Failed to save configuration');
    process.exit(1);
  }
}

/**
 * Reset configuration to defaults
 */
export function resetConfig() {
  const success = config.reset();

  if (success) {
    logger.success('Configuration reset to defaults');
  } else {
    logger.error('Failed to reset configuration');
    process.exit(1);
  }
}

/**
 * Open config file in editor
 */
export function editConfig() {
  const configPath = config.getConfigPath();
  logger.info(`Config file location: ${chalk.cyan(configPath)}`);
  logger.info('Open this file in your editor to make changes');
}

/**
 * Main config command handler
 */
export default function configCommand(action, key, value) {
  try {
    switch (action) {
      case 'show':
      case 'list':
        showConfig();
        break;

      case 'get':
        if (!key) {
          logger.error('Please specify a configuration key');
          process.exit(1);
        }
        getConfigValue(key);
        break;

      case 'set':
        if (!key || value === undefined) {
          logger.error('Please specify both key and value');
          logger.info('Usage: cyber-walker config set <key> <value>');
          process.exit(1);
        }
        setConfigValue(key, value);
        break;

      case 'reset':
        resetConfig();
        break;

      case 'edit':
      case 'path':
        editConfig();
        break;

      default:
        logger.error(`Unknown action: ${action}`);
        logger.info('Available actions: show, get, set, reset, edit');
        process.exit(1);
    }
  } catch (error) {
    logger.error('Config command failed:', error.message);
    process.exit(1);
  }
}
