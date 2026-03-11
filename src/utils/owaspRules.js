// Define OWASP Top 10 rules (simplified regex examples)
export const owaspRules = [
    {
      id: 'A1:2021-Broken Access Control',
      pattern: /.*(admin|root).*password.*/i,
      description: 'Hardcoded credentials or access control issues'
    },
    {
      id: 'A2:2021-Cryptographic Failures',
      pattern: /.*MD5|SHA1.*/i,
      description: 'Usage of weak hashing algorithms'
    },
    {
      id: 'A3:2021-Injection',
      pattern: /.*(sqlQuery|executeQuery|exec).*/i,
      description: 'Potential SQL Injection'
    },
    {
      id: 'A5:2021-Security Misconfiguration',
      pattern: /.*DEBUG_MODE.*/i,
      description: 'Debug mode or misconfigurations exposed'
    },
    {
      id: 'A9:2021-Security Logging & Monitoring',
      pattern: /.*console\.log.*password.*/i,
      description: 'Sensitive data exposed in logs'
    },
    // Add more rules for other OWASP Top 10 items
  ];
  