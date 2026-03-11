import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CONFIG_DIR = path.join(os.homedir(), '.cyber-walker');
const CONFIG_FILE = path.join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG = {
  apiKey: '',
  model: 'gemini-2.0-flash-exp',
  maxTokens: 8192,
  temperature: 0.7,
  outputFormat: 'table',
  scanPatterns: ['**/*.js', '**/*.ts', '**/*.java', '**/*.py', '**/package.json', '**/pom.xml'],
  ignorePatterns: ['node_modules/**', '.git/**', 'dist/**', 'build/**'],
  theme: 'dark',
  verbose: false,
  autoUpdate: true
};

export class Config {
  constructor() {
    this.config = this.load();
  }

  /**
   * Ensure config directory exists
   */
  ensureConfigDir() {
    if (!fs.existsSync(CONFIG_DIR)) {
      fs.mkdirSync(CONFIG_DIR, { recursive: true });
    }
  }

  /**
   * Load configuration from file or create default
   */
  load() {
    try {
      this.ensureConfigDir();

      if (fs.existsSync(CONFIG_FILE)) {
        const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
        return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
      }

      // Create default config file
      this.save(DEFAULT_CONFIG);
      return { ...DEFAULT_CONFIG };
    } catch (error) {
      console.error('Failed to load config:', error.message);
      return { ...DEFAULT_CONFIG };
    }
  }

  /**
   * Save configuration to file
   */
  save(config = this.config) {
    try {
      this.ensureConfigDir();
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
      this.config = config;
      return true;
    } catch (error) {
      console.error('Failed to save config:', error.message);
      return false;
    }
  }

  /**
   * Get a config value
   */
  get(key) {
    return this.config[key];
  }

  /**
   * Set a config value
   */
  set(key, value) {
    this.config[key] = value;
    return this.save();
  }

  /**
   * Get all config
   */
  getAll() {
    return { ...this.config };
  }

  /**
   * Reset to defaults
   */
  reset() {
    this.config = { ...DEFAULT_CONFIG };
    return this.save();
  }

  /**
   * Get config file path
   */
  getConfigPath() {
    return CONFIG_FILE;
  }

  /**
   * Validate API key is set
   */
  validateApiKey() {
    const apiKey = this.get('apiKey') || process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'API key not configured. Set it using:\n' +
        '  cyber-walker config set apiKey YOUR_API_KEY\n' +
        '  or set GEMINI_API_KEY environment variable'
      );
    }
    return apiKey;
  }
}

export default new Config();
