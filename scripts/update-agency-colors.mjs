// Regenerates src/agency-colors.json from vasile/swiss-transit-colors.
// Usage: npm run update-colors
import { writeFile } from 'node:fs/promises';
import { parse } from 'yaml';

const SOURCE = 'https://raw.githubusercontent.com/vasile/swiss-transit-colors/master/agency_colors.yml';

const response = await fetch(SOURCE);
if (!response.ok) {
    throw new Error(`Failed to fetch ${SOURCE}: ${response.status}`);
}
const doc = parse(await response.text(), { maxAliasCount: 1000, merge: true });

const agencies = {};
for (const agency of Object.values(doc.agency)) {
    agencies[agency.short_name] = { ...agencies[agency.short_name], ...agency.vehicle_types };
}

const target = new URL('../src/agency-colors.json', import.meta.url);
await writeFile(target, JSON.stringify(agencies) + '\n');
console.log(`Wrote ${target.pathname}`);
