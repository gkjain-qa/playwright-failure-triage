import { readFileSync } from 'node:fs';

type Result = { status: string; error?: { message?: string } };
type TestCase = {
  annotations: { type: string; description?: string }[];
  results: Result[];
};
type Spec = { title: string; tests: TestCase[] };
type Suite = { specs?: Spec[]; suites?: Suite[] };

const strip = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');

function categorize(msg: string): string {
  if (/net::ERR_|ECONNREFUSED|ENOTFOUND|\b50[234]\b|page\.goto: Timeout/.test(msg)) return 'environment';
  if (/toHaveCount/.test(msg)) return 'test-data-drift';
  if (/Expected/.test(msg) && /Received/.test(msg)) return 'product-bug';
  if (/Timeout/.test(msg) && /waiting for/.test(msg)) return 'locator-drift';
  return 'unknown';
}

function collect(suite: Suite, out: Spec[]) {
  out.push(...(suite.specs ?? []));
  (suite.suites ?? []).forEach((s) => collect(s, out));
}

const file = process.argv[2] ?? 'reports/report.json';
const report = JSON.parse(readFileSync(file, 'utf8'));
const specs: Spec[] = [];
report.suites.forEach((s: Suite) => collect(s, specs));

let total = 0;
let matched = 0;
for (const spec of specs) {
  for (const t of spec.tests) {
    const last = t.results.at(-1);
    if (!last || last.status === 'passed') continue;
    const msg = strip(last.error?.message ?? '');
    const category = categorize(msg);
    const expected = t.annotations.find((a) => a.type === 'expected')?.description;
    total++;
    if (category === expected) matched++;
    console.log(`FAIL: ${spec.title}`);
    console.log(`  category: ${category}${expected ? `  (expected: ${expected})` : ''}`);
    console.log(`  first line: ${msg.split('\n')[0]}\n`);
  }
}
console.log(`Matched ${matched} of ${total} planted failures.`);