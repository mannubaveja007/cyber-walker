import fetch from 'node-fetch';

export async function queryOSV(name, version) {
  const osvQuery = {
    version: version.replace('^', ''),
    package: { name, ecosystem: "npm" }
  };

  const res = await fetch('https://api.osv.dev/v1/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(osvQuery)
  });

  const data = await res.json();
  return data.vulns || [];
}
