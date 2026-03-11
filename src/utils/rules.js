/**
 * Enhanced OWASP Top 10 security rules with better patterns
 */
export const securityRules = [
  // A01:2021 - Broken Access Control
  {
    id: 'A01:2021-001',
    category: 'Broken Access Control',
    severity: 'Critical',
    pattern: /(password|passwd|pwd)\s*=\s*['"](?!.*process\.env|.*config\.|.*Config\.).{3,}['"]/gi,
    description: 'Hardcoded password detected',
    keywords: ['password', 'credential', 'hardcoded'],
    recommendation: 'Store passwords in environment variables or secure vaults (e.g., AWS Secrets Manager, HashiCorp Vault)'
  },
  {
    id: 'A01:2021-002',
    category: 'Broken Access Control',
    severity: 'High',
    pattern: /(api[_-]?key|apikey|api[_-]?secret)\s*=\s*['"][a-zA-Z0-9]{20,}['"]/gi,
    description: 'Hardcoded API key detected',
    keywords: ['api', 'key', 'hardcoded'],
    recommendation: 'Move API keys to environment variables or configuration management'
  },
  {
    id: 'A01:2021-003',
    category: 'Broken Access Control',
    severity: 'High',
    pattern: /\.hasRole\(['"]admin['"]\)\s*\?\s*.*\s*:\s*null/gi,
    description: 'Weak role-based access control',
    keywords: ['access', 'control', 'rbac'],
    recommendation: 'Implement proper RBAC with middleware and centralized authorization'
  },

  // A02:2021 - Cryptographic Failures
  {
    id: 'A02:2021-001',
    category: 'Cryptographic Failures',
    severity: 'High',
    pattern: /\b(md5|sha1)\s*\(/gi,
    description: 'Weak cryptographic algorithm (MD5/SHA1) usage',
    keywords: ['crypto', 'hash', 'md5', 'sha1'],
    recommendation: 'Use SHA-256, SHA-3, or bcrypt for hashing. For passwords, use bcrypt, scrypt, or Argon2'
  },
  {
    id: 'A02:2021-002',
    category: 'Cryptographic Failures',
    severity: 'Critical',
    pattern: /createCipher\(['"]des['"]|createCipher\(['"]rc4['"]/gi,
    description: 'Weak encryption algorithm (DES/RC4) detected',
    keywords: ['crypto', 'encryption', 'des', 'rc4'],
    recommendation: 'Use AES-256-GCM or ChaCha20-Poly1305 for encryption'
  },
  {
    id: 'A02:2021-003',
    category: 'Cryptographic Failures',
    severity: 'Medium',
    pattern: /Math\.random\(\)(?!.*test|.*mock)/gi,
    description: 'Insecure random number generation',
    keywords: ['random', 'crypto'],
    recommendation: 'Use crypto.randomBytes() for cryptographic operations'
  },

  // A03:2021 - Injection
  {
    id: 'A03:2021-001',
    category: 'Injection',
    severity: 'Critical',
    pattern: /\.(query|execute|raw)\s*\(\s*['"`].*\$\{[^}]+\}.*['"`]\s*\)/gi,
    description: 'Potential SQL injection via string interpolation',
    keywords: ['sql', 'injection', 'query'],
    recommendation: 'Use parameterized queries or prepared statements instead of string concatenation'
  },
  {
    id: 'A03:2021-002',
    category: 'Injection',
    severity: 'Critical',
    pattern: /exec\s*\(\s*(?!['"`])[^)]*\+[^)]*\)/gi,
    description: 'Potential command injection',
    keywords: ['command', 'injection', 'exec'],
    recommendation: 'Avoid using exec with user input. Use spawn with argument arrays instead'
  },
  {
    id: 'A03:2021-003',
    category: 'Injection',
    severity: 'High',
    pattern: /eval\s*\(/gi,
    description: 'Dangerous eval() usage detected',
    keywords: ['eval', 'injection'],
    recommendation: 'Never use eval() with user input. Use safer alternatives like JSON.parse() or Function constructor with validation'
  },
  {
    id: 'A03:2021-004',
    category: 'Injection',
    severity: 'High',
    pattern: /innerHTML\s*=(?!.*DOMPurify|.*sanitize)/gi,
    description: 'Potential XSS via innerHTML without sanitization',
    keywords: ['xss', 'injection', 'html'],
    recommendation: 'Use textContent or sanitize HTML with DOMPurify before assigning to innerHTML'
  },
  {
    id: 'A03:2021-005',
    category: 'Injection',
    severity: 'Medium',
    pattern: /dangerouslySetInnerHTML(?!.*DOMPurify|.*sanitize)/gi,
    description: 'Potential XSS via dangerouslySetInnerHTML',
    keywords: ['xss', 'react', 'injection'],
    recommendation: 'Sanitize HTML content with DOMPurify before using dangerouslySetInnerHTML'
  },

  // A04:2021 - Insecure Design
  {
    id: 'A04:2021-001',
    category: 'Insecure Design',
    severity: 'Medium',
    pattern: /setTimeout\s*\(\s*['"`].*\$\{.*\}.*['"`]/gi,
    description: 'Dynamic code execution in setTimeout',
    keywords: ['timeout', 'injection'],
    recommendation: 'Pass a function reference instead of a string to setTimeout'
  },

  // A05:2021 - Security Misconfiguration
  {
    id: 'A05:2021-001',
    category: 'Security Misconfiguration',
    severity: 'Medium',
    pattern: /(debug|DEBUG)[\s:=]*true|enableDebug\s*=\s*true/gi,
    description: 'Debug mode enabled',
    keywords: ['debug', 'config'],
    recommendation: 'Disable debug mode in production environments'
  },
  {
    id: 'A05:2021-002',
    category: 'Security Misconfiguration',
    severity: 'High',
    pattern: /cors\(\s*\{\s*origin:\s*['"]?\*['"]?\s*\}/gi,
    description: 'CORS wildcard origin (*) detected',
    keywords: ['cors', 'security', 'config'],
    recommendation: 'Restrict CORS to specific trusted domains'
  },
  {
    id: 'A05:2021-003',
    category: 'Security Misconfiguration',
    severity: 'Medium',
    pattern: /rejectUnauthorized:\s*false|NODE_TLS_REJECT_UNAUTHORIZED.*=.*['"]?0['"]?/gi,
    description: 'TLS certificate validation disabled',
    keywords: ['tls', 'ssl', 'security'],
    recommendation: 'Enable certificate validation in production'
  },

  // A07:2021 - Identification and Authentication Failures
  {
    id: 'A07:2021-001',
    category: 'Authentication Failures',
    severity: 'High',
    pattern: /bcrypt\.hash.*rounds?:\s*([1-9]|10)\b/gi,
    description: 'Weak bcrypt salt rounds (should be >= 12)',
    keywords: ['bcrypt', 'hash', 'password'],
    recommendation: 'Use at least 12 rounds for bcrypt (recommended: 12-15)'
  },
  {
    id: 'A07:2021-002',
    category: 'Authentication Failures',
    severity: 'Medium',
    pattern: /maxAge:\s*\d{10,}/gi,
    description: 'Very long session timeout detected',
    keywords: ['session', 'timeout', 'auth'],
    recommendation: 'Set reasonable session timeouts (e.g., 15-30 minutes for sensitive apps)'
  },

  // A08:2021 - Software and Data Integrity Failures
  {
    id: 'A08:2021-001',
    category: 'Integrity Failures',
    severity: 'High',
    pattern: /<script\s+src=['"]https?:\/\/[^'"]+['"](?!\s+integrity=)/gi,
    description: 'External script without integrity check (SRI)',
    keywords: ['integrity', 'sri', 'script'],
    recommendation: 'Add integrity attribute with SRI hash to external scripts'
  },

  // A09:2021 - Security Logging and Monitoring Failures
  {
    id: 'A09:2021-001',
    category: 'Logging Failures',
    severity: 'High',
    pattern: /console\.log.*\b(password|token|secret|auth)\b(?!.*example|.*test|.*demo|.*config|.*Config)/gi,
    description: 'Sensitive data exposed in console logs',
    keywords: ['logging', 'password', 'sensitive'],
    recommendation: 'Remove or sanitize sensitive data before logging'
  },
  {
    id: 'A09:2021-002',
    category: 'Logging Failures',
    severity: 'Medium',
    pattern: /catch\s*\([^)]*\)\s*\{\s*\}/gi,
    description: 'Empty catch block - errors not logged',
    keywords: ['error', 'logging', 'exception'],
    recommendation: 'Log errors appropriately for monitoring and debugging'
  },

  // A10:2021 - Server-Side Request Forgery (SSRF)
  {
    id: 'A10:2021-001',
    category: 'SSRF',
    severity: 'Critical',
    pattern: /fetch\s*\(\s*(?:req\.|request\.|params\.|query\.)[^)]+\)|axios\.get\s*\(\s*(?:req\.|request\.|params\.|query\.)/gi,
    description: 'Potential SSRF - fetching URL from user input',
    keywords: ['ssrf', 'fetch', 'request'],
    recommendation: 'Validate and whitelist URLs before fetching. Use URL parsing to check domains'
  },

  // Additional Common Vulnerabilities
  {
    id: 'MISC-001',
    category: 'Information Disclosure',
    severity: 'Low',
    pattern: /(?:require|import|readFile|readFileSync|writeFile|open)\s*\(\s*['"`]\.env['"`]/gi,
    description: 'Direct access to .env file detected',
    keywords: ['env', 'file', 'sensitive'],
    recommendation: 'Use dotenv package instead of directly accessing .env files'
  },
  {
    id: 'MISC-002',
    category: 'Denial of Service',
    severity: 'Medium',
    pattern: /new\s+RegExp\s*\([^)]*\+[^)]*\)|new\s+RegExp\s*\(\s*(?:req\.|request\.|params\.|query\.)/gi,
    description: 'Potential ReDoS - user-controlled regex',
    keywords: ['regex', 'dos', 'redos'],
    recommendation: 'Avoid creating regex from user input. Use pre-defined patterns'
  }
];

/**
 * Get rules by severity
 */
export function getRulesBySeverity(severity) {
  return securityRules.filter(rule =>
    rule.severity.toLowerCase() === severity.toLowerCase()
  );
}

/**
 * Get rules by category
 */
export function getRulesByCategory(category) {
  return securityRules.filter(rule =>
    rule.category.toLowerCase().includes(category.toLowerCase())
  );
}

/**
 * Get rules by keyword
 */
export function getRulesByKeyword(keyword) {
  const lowerKeyword = keyword.toLowerCase();
  return securityRules.filter(rule =>
    rule.keywords.some(k => k.includes(lowerKeyword)) ||
    rule.description.toLowerCase().includes(lowerKeyword)
  );
}

export default securityRules;
