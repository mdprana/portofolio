async function main() {
  const assert = await import('node:assert/strict');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const ts = (await import('typescript')).default;
  const sharp = (await import('sharp')).default;
  const root = path.resolve(__dirname, '..');
  const source = fs.readFileSync(path.join(root, 'lib/content.ts'), 'utf8');
  const compiled = { exports: {} };
  new Function('exports', 'module', ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(compiled.exports, compiled);
  const { profile, timeline } = compiled.exports;
  assert.deepEqual(timeline[0], {
    period: 'Start immediately',
    role: 'Apple Developer Academy @ UC, Surabaya - Cohort 2027',
    org: 'Universitas Ciputra, Surabaya',
    logo: '/logos/experience/apple-uc.webp',
    logoLarge: true,
    description: 'Cohort 2027.',
  });
  assert.equal(profile.summary.length, 4);
  assert.ok(profile.summary.every(paragraph => typeof paragraph === 'string' && paragraph.length > 50));
  const logo = await sharp(path.join(root, 'public', timeline[0].logo)).metadata();
  assert.deepEqual([logo.format, logo.width, logo.height], ['webp', 1000, 320]);
  const about = fs.readFileSync(path.join(root, '.next/server/app/about.html'), 'utf8');
  for (const text of [timeline[0].period, timeline[0].role, timeline[0].org, timeline[0].logo]) assert.ok(about.includes(text), text);
  assert.match(about, /src="\/logos\/experience\/apple-uc.webp"[^>]*width="200"[^>]*height="64"/);
  console.log('Apple copy checks passed: exact first Academy entry, WebP 1000x320 (200:64), four Home summary paragraphs, production About entry.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
