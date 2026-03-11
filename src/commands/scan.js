import fs from 'fs';
import fetch from 'node-fetch';
import { queryOSV } from '../utils/osv.js';

export default async function scan(opts) {
  const pkg = JSON.parse(fs.readFileSync(opts.file, 'utf8'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };

  console.log(`📦 Found ${Object.keys(deps).length} dependencies\n`);

  for (const [name, version] of Object.entries(deps)) {
    const vulns = await queryOSV(name, version);

    if (vulns.length > 0) {
      console.log(`🚨 ${name}@${version} has ${vulns.length} vulnerabilities`);
      vulns.forEach(v => console.log(`  - ${v.id}: ${v.summary}`));
    } else {
      console.log(`✅ ${name}@${version} — no known vulns`);
    }
  }
}
