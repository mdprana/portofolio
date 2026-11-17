async function main() {
const assert = (await import('node:assert/strict')).default;
const fs = await import('node:fs');
const path = await import('node:path');
const ts = (await import('typescript')).default;
const sharp = (await import('sharp')).default;
const { execFileSync } = await import('node:child_process');
const root = path.resolve(__dirname, '..');
function load(source) {
  const compiled = { exports: {} };
  new Function('exports', 'module', ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(compiled.exports, compiled);
  return compiled.exports;
}
const expected = ['mentalys', 'snag', 'fishpro', 'agen-inbox', 'siraja', 'substrate-dev-template', 'locus-hotel', 'emotiscan'];
function inventory(content) {
  assert.deepEqual(content.projects.map(p => p.slug), expected);
  assert.equal(new Set(content.projects.map(p => p.slug)).size, 8);
  assert.deepEqual(content.homeProjects.map(p => p.slug), ['mentalys', 'snag', 'fishpro', 'locus-hotel']);
  assert.equal(content.projectBySlug('insight-ptn'), undefined);
  for (const [i, slug] of expected.entries()) assert.equal(content.nextProject(slug).slug, expected[(i + 1) % 8]);
}
  const source = fs.readFileSync(path.join(root, 'lib/content.ts'), 'utf8');
  const content = load(source);
  inventory(content);
  const missing = load(source);
  missing.projects.splice(1, 1);
  assert.throws(() => inventory(missing), assert.AssertionError);
  const reordered = load(source);
  [reordered.projects[1], reordered.projects[2]] = [reordered.projects[2], reordered.projects[1]];
  assert.throws(() => inventory(reordered), assert.AssertionError);
  const before = load(execFileSync('git', ['show', 'HEAD:lib/content.ts'], {cwd: root, encoding:'utf8'}));
  for (const slug of expected.filter(s => s !== 'snag')) assert.deepEqual(content.projectBySlug(slug), slug === 'agen-inbox' ? { ...before.projectBySlug(slug), featured: false } : before.projectBySlug(slug), `Preserved ${slug}`);
  for (const key of ['profile', 'timeline', 'tools', 'stackLogos']) assert.deepEqual(content[key], before[key], `Preserved ${key}`);
  const snag = content.projectBySlug('snag');
  assert.deepEqual([snag.title, snag.year, snag.tags, snag.featured, snag.role, snag.type, snag.stack, snag.demoUrl, snag.repoUrl, snag.metrics], ['Snag', '2026', ['Web'], true, 'Full-stack Developer', 'Personal Project / Free-game Discovery', 'Next.js, React, TypeScript, Tailwind CSS, SQLite, Vercel', 'https://snag.mdprana.site', 'https://github.com/mdprana/snag', []]);
  assert.deepEqual(content.filters, ['All', 'Machine Learning', 'Mobile', 'Web']);
   assert.equal(snag.gallery.length, 5);
   assert.deepEqual(snag.gallery.map(asset => asset.src), ['home.webp', 'feed.webp', 'game-details.webp', 'mobile-board.webp', 'mobile-detail-board.webp'].map(file => `/projects/snag/${file}`));
   assert.doesNotMatch(JSON.stringify(snag.gallery), /mobile-(home|feed|detail)-full/);
  for (const name of snag.stack.split(', ')) assert.ok(fs.statSync(path.join(root, 'public', content.stackLogos[name])).isFile(), name);
  assert.deepEqual([snag.image.width, snag.image.height], [1296, 1440]);
  assert.equal(snag.image.src, '/projects/snag.png');
  assert.equal((await import('node:crypto')).createHash('sha256').update(fs.readFileSync(path.join(root, 'public/projects/snag.png'))).digest('hex'), 'bca45ed9ddf72cfb09438f787f0d8fb6cd62889d572efcd0f51a273b36e5f351', 'exact approved cover bytes');
  assert.ok(snag.gallery.some(g => g.src === '/projects/snag/mobile-board.webp'));
  for (const f of ['home', 'feed', 'detail']) assert.equal((await sharp(path.join(root, `public/projects/snag/mobile-${f}-full.webp`)).metadata()).width, 780);
  for (const asset of [snag.image, ...snag.gallery]) {
    const metadata = await sharp(path.join(root, 'public', asset.src)).metadata();
    assert.deepEqual([metadata.format, metadata.width, metadata.height], [asset.src.endsWith('.png') ? 'png' : 'webp', asset.width, asset.height]);
    assert.ok(asset.alt.length > 40);
  }
  assert.doesNotMatch(JSON.stringify(snag), /—|\d+%/);
  const base = process.argv[2];
  if (base) for (const [route, status] of [['/projects/snag', 200], ['/projects/insight-ptn', 404]]) assert.equal((await fetch(new URL(route, base), {redirect:'manual'})).status, status, route);
  console.log('PASS Snag inventory, chronology, Home, next cycle, preservation, stack/assets; missing and reordered negative mutations rejected' + (base ? '; HTTP 200/404 verified' : '; HTTP checks require base URL'));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
