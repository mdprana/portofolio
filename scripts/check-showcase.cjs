async function main() {
const assert = (await import('node:assert/strict')).default;
const fs = await import('node:fs');
const path = await import('node:path');
const { execFileSync } = await import('node:child_process');
const ts = (await import('typescript')).default;
const sharp = (await import('sharp')).default;
const root = path.resolve(__dirname, '..');
function load(source) {
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const compiled = { exports: {} };
  new Function('exports', 'module', output)(compiled.exports, compiled);
  return compiled.exports;
}
  const { projects, filters, homeProjects, projectBySlug, nextProject, stackLogos, tools } = load(fs.readFileSync(path.join(root, 'lib/content.ts'), 'utf8'));
  const before = load(execFileSync('git', ['show', 'HEAD:lib/content.ts'], { cwd: root, encoding: 'utf8' }));
  assert.deepEqual(filters, ['All', 'Machine Learning', 'Mobile', 'Web', 'Data']); assert.ok(filters.slice(1).every((f) => projects.some((p) => p.tags.includes(f))), 'every filter chip has a project');

   const inventory = ['mentalys', 'fishpro', 'agen-inbox', 'siraja', 'insight-ptn', 'substrate-dev-template', 'emotiscan', 'locus-hotel'];
   assert.equal(projects[0].slug, 'mentalys');
   for (let i = 2; i < projects.length; i++) assert.ok(Number(projects[i - 1].year) >= Number(projects[i].year), projects[i].slug);
   assert.ok(projects.findIndex(p => p.slug === 'fishpro') < projects.findIndex(p => p.slug === 'agen-inbox'));
  assert.deepEqual(projects.map(p => p.slug), inventory);
  assert.equal(new Set(projects.map(p => p.slug)).size, projects.length);
   const featured = ['mentalys', 'fishpro', 'agen-inbox', 'locus-hotel'];
   assert.deepEqual(homeProjects.map(p => p.slug), featured);
   for (let i = 2; i < homeProjects.length; i++) assert.ok(Number(homeProjects[i - 1].year) >= Number(homeProjects[i].year), homeProjects[i].slug);
   assert.deepEqual(homeProjects.map(p => p.slug), projects.filter(p => p.featured).map(p => p.slug));
   assert.deepEqual(new Set(projects.filter(p => p.featured).map(p => p.slug)), new Set(featured));
   for (const slug of ['nodewatch', 'ledger', 'sentra', 'bloom', 'atlas']) assert.equal(projectBySlug(slug), undefined);
   for (const slug of inventory.filter(s => !['fishpro', 'agen-inbox'].includes(s))) {
     const original = before.projects.find(p => p.slug === slug);
     assert.ok(original, `Missing preservation baseline: ${slug}`);
      const current = projectBySlug(slug);
      const copyOnly = {
        siraja: { caseStudy: { ...current.caseStudy, result: original.caseStudy.result }, gallery: current.gallery.map((asset, i) => ({ ...asset, alt: original.gallery[i].alt })) },
        emotiscan: { caseStudy: { ...current.caseStudy, result: original.caseStudy.result } },
        'substrate-dev-template': { caseStudy: { ...current.caseStudy, result: original.caseStudy.result }, gallery: current.gallery.map((asset, i) => ({ ...asset, alt: original.gallery[i].alt })) },
      };
      assert.deepEqual({ ...current, ...copyOnly[slug] }, { ...original, featured: featured.includes(slug) });
   }
  for (const [index, slug] of inventory.entries()) assert.equal(nextProject(slug).slug, inventory[(index + 1) % inventory.length]);
  for (const [slug, title, year, role, type, stack, repo, gallery] of [
    ['siraja', 'SIRAJA', '2025', 'Academic Team Contributor', 'Academic Team Project / Audio Classification', 'Python, TensorFlow, Keras, Librosa, Streamlit', 'https://github.com/mdprana/SIRAJA', ['overview', 'upload', 'signals', 'about']],
    ['emotiscan', 'EmotiScan', '2024', 'Developer', 'Academic Project / Facial Expression Recognition', 'Python, OpenCV, TensorFlow, scikit-image, Streamlit', 'https://github.com/mdprana/Realtime-Face-Emotion-Recognition-Using-GLCM-and-ANN', ['upload', 'camera', 'distribution', 'confusion']],
  ]) {
    const p = projectBySlug(slug);
    assert.deepEqual([p.title, p.year, p.role, p.type, p.stack, p.repoUrl], [title, year, role, type, stack, repo]);
    assert.deepEqual(p.tags, ['Machine Learning']);
     assert.equal(p.featured, false);
    assert.equal(p.demoUrl, undefined);
    assert.deepEqual(p.metrics, []);
    assert.deepEqual(p.gallery.map(a => a.src), gallery.map(name => `/projects/${slug}/${name}.webp`));
    assert.deepEqual([p.image.width, p.image.height], [1296, 1440]);
    assert.equal(p.image.src, `/projects/${slug}.webp`);
    assert.ok(p.summary.length > 50);
    assert.doesNotMatch(JSON.stringify(p.caseStudy), /\baccuracy\b|\d+(?:\.\d+)?%|I trained/i);
    for (const asset of [p.image, ...p.gallery]) {
      assert.ok(asset.alt.length > 40);
      const metadata = await sharp(path.join(root, 'public', asset.src)).metadata();
      assert.equal(metadata.format, 'webp');
      assert.deepEqual([metadata.width, metadata.height], [asset.width, asset.height]);
    }
  }
  const sj = projectBySlug('siraja');
  assert.match(sj.summary, /52 MFCC.*CNN-LSTM.*Normal, Murmur or Artifact/);
  assert.match(sj.caseStudy.approach, /Our team used/);
   assert.match(sj.caseStudy.result, /screening aid, not a diagnostic device.*does not replace professional medical assessment/);
   assert.match(sj.caseStudy.result, /local run of the academic app.*live demo has not been verified/);
  const es = projectBySlug('emotiscan');
  assert.match(es.summary, /GLCM.*artificial neural network.*eight AffectNet classes/);
  for (const label of ['anger', 'disgust', 'fear', 'happiness', 'neutral', 'sadness', 'surprise', 'contempt']) assert.ok(es.caseStudy.problem.includes(label));
  assert.match(es.caseStudy.approach, /desktop GLCM and Streamlit histogram\/summary-statistic feature pipelines differ; web inference equivalence is not verified/);
  assert.match(es.caseStudy.result, /individual images or camera snapshots, not continuous video/);
   assert.match(es.caseStudy.result, /Expression labels do not establish a person's internal emotional state/);
   assert.match(es.caseStudy.result, /not been independently reproduced.*local run.*live demo has not been verified/);
  for (const asset of es.gallery.slice(2)) assert.match(asset.alt, /not independently reproduced/);
  for (const slug of ['siraja', 'emotiscan']) assert.deepEqual(fs.readdirSync(path.join(root, 'public/projects', slug)).sort(), projectBySlug(slug).gallery.map(a => path.basename(a.src)).sort());
  for (const [slug, title, year, role, type, stack, demo, gallery, logos] of [
    ['substrate-dev-template', 'Polkadot.js Interface', '2025', 'Frontend Developer', 'Developer Bootcamp / Blockchain Interface', 'React, TypeScript, Tailwind CSS, Polkadot.js API, Netlify', 'https://mdprana-polkadotjs-interface.netlify.app/', ['home', 'chain-state', 'extrinsics'], ['react.svg', 'typescript.svg', 'tailwindcss.svg', 'polkadot.svg', 'netlify.svg']],
    ['agen-inbox', 'Agen Inbox', '2026', 'Full-stack Developer', 'Private Workspace / Email Workflow', 'Next.js, React, Google Sheets API, Cloudflare, Upstash, Vercel', 'https://agen-inbox.vercel.app/', ['dashboard-light', 'dashboard-dark', 'message-detail', 'manual-review', 'settings', 'login-desktop'], ['nextdotjs.svg', 'react.svg', 'googlesheets.svg', 'cloudflare.svg', 'upstash.svg', 'vercel.svg']],
  ]) {
    const p = projectBySlug(slug);
    assert.deepEqual([p.title, p.year, p.role, p.type, p.stack, p.repoUrl, p.demoUrl], [title, year, role, type, stack, `https://github.com/mdprana/${slug}`, demo]);
    assert.deepEqual(p.tags, ['Web']);
     assert.equal(p.featured, slug === 'agen-inbox');
     assert.deepEqual(p.metrics, []);
    assert.ok(p.summary.length > 50);
    assert.equal(p.image.src, `/projects/${slug}.webp`);
    assert.deepEqual([p.image.width, p.image.height], [1296, 1440]);
    assert.match(p.image.alt, slug === 'agen-inbox' ? /synthetic demonstration desktop.*laptop.*inbox.*phone.*public login.*other phone/ : /laptop plus two phones/);
    assert.deepEqual(p.gallery.map(a => a.src), gallery.map(name => `/projects/${slug}/${name}.webp`));
    assert.deepEqual(p.gallery.map(a => [a.width, a.height]), slug === 'agen-inbox' ? Array(6).fill([2880, 1864]) : gallery.map(() => [2880, 1800]));
    assert.deepEqual(fs.readdirSync(path.join(root, 'public/projects', slug)).sort(), gallery.map(name => `${name}.webp`).sort());
    for (const [index, name] of stack.split(', ').entries()) {
      assert.equal(stackLogos[name], `/logos/${logos[index]}`);
      assert.ok(fs.statSync(path.join(root, 'public', stackLogos[name])).isFile());
    }
    for (const asset of [p.image, ...p.gallery]) {
      assert.ok(asset.alt.length > 40);
      const metadata = await sharp(path.join(root, 'public', asset.src)).metadata();
      assert.equal(metadata.format, 'webp');
      assert.deepEqual([metadata.width, metadata.height], [asset.width, asset.height]);
    }
  }
  const pk = projectBySlug('substrate-dev-template');
  assert.match(pk.caseStudy.approach, /contributed the interface on a bootcamp starter repository, not the original chain architecture/);
  assert.match(pk.caseStudy.approach, /React 19.*Westend.*Zombienet.*custom RPC.*wallet connection/);
   assert.match(pk.caseStudy.result, /Screenshots show preparation only.*Transaction submission and transfer execution have not been independently verified.*not a production-ready runtime implementation/);
   assert.match(pk.gallery[2].alt, /preparation.*execution is unverified/);
  const ai = projectBySlug('agen-inbox');
   const originalAi = before.projects.find(p => p.slug === 'agen-inbox');
   for (const key of ['slug', 'title', 'year', 'tags', 'role', 'type', 'cover', 'repoUrl', 'demoUrl', 'metrics']) assert.deepEqual(ai[key], originalAi[key], `Agen preserved field: ${key}`);
   assert.equal(ai.gallery.length, 6);
   assert.doesNotMatch(ai.stack, /Gmail|Outlook|Graph/);
   const cloudflare = fs.readFileSync(path.join(root, 'public/logos/cloudflare.svg'), 'utf8');
   assert.match(cloudflare, /<title>Cloudflare<\/title>/);
   assert.match(cloudflare, /<path\b/);
   assert.doesNotMatch(cloudflare, /<script|<image|href=|onload=/i);
   assert.match(ai.caseStudy.approach, /Google Sheets integration, Cloudflare email ingestion and Upstash-backed session storage.*manual.*BERHASIL\/GAGAL.*selected Status cell.*no automatic activation/);
    assert.match(ai.caseStudy.result, /restricted-access workspace with a private repository.*real frontend running locally with synthetic demonstration data.*public login.*empty fields.*Live mailbox access, activation and Google Sheets writes remain unverified/);
    for (const [index, asset] of ai.gallery.entries()) assert.match(asset.alt, index < 5 ? /synthetic demonstration data/ : /public login with empty credential fields/);
    assert.doesNotMatch(JSON.stringify(ai), /redacted|sanitized owner/i);
  assert.doesNotMatch(JSON.stringify([pk, ai]), /\bBRI\b|\d+(?:\.\d+)?%/i);
  const fp = projectBySlug('fishpro');
  const fpGallery = ['dashboard-light', 'dashboard-dark', 'purchase-orders', 'receiving', 'batches', 'production', 'packing'];
  assert.deepEqual([fp.title, fp.year, fp.featured, fp.repoUrl, fp.demoUrl], ['FishPro', '2026', true, 'https://github.com/mdprana/fishpro', 'https://fishpro.vercel.app']);
  assert.deepEqual(fp.tags, ['Web']);
  assert.deepEqual(fp.metrics, []);
  assert.deepEqual([fp.image.src, fp.image.width, fp.image.height], ['/projects/fishpro.webp', 1296, 1440]);
  for (const re of [/laptop plus two phones/, /light-theme/, /dark theme/]) assert.match(fp.image.alt, re);
  assert.deepEqual(fp.gallery.map(a => a.src), fpGallery.map(name => `/projects/fishpro/${name}.webp`));
  assert.deepEqual(fp.gallery.map(a => [a.width, a.height]), fpGallery.map(() => [2880, 1800]));
  assert.deepEqual(fs.readdirSync(path.join(root, 'public/projects/fishpro')).sort(), fp.gallery.map(a => path.basename(a.src)).sort());
  const fpLogos = ['php.svg', 'laravel.svg', 'laravel.svg', 'tailwindcss.svg', 'vite.svg', 'chartdotjs.svg', 'sqlite.svg', 'vercel.svg'];
  for (const [index, name] of fp.stack.split(', ').entries()) {
    assert.equal(stackLogos[name], `/logos/${fpLogos[index]}`);
    assert.ok(fs.statSync(path.join(root, 'public', stackLogos[name])).isFile());
  }
  for (const asset of [fp.image, ...fp.gallery]) {
    assert.ok(asset.alt.length > 40);
    const metadata = await sharp(path.join(root, 'public', asset.src)).metadata();
    assert.equal(metadata.format, 'webp');
    assert.deepEqual([metadata.width, metadata.height], [asset.width, asset.height]);
  }
   assert.doesNotMatch(JSON.stringify(fp.caseStudy), /\d+(?:\.\d+)?%/);
   assert.match(fp.caseStudy.result, /public demo on Vercel with resettable fictional seed data, also used in the gallery/);
   const detailSource = fs.readFileSync(path.join(root, 'app/projects/[slug]/page.tsx'), 'utf8');
   assert.doesNotMatch(detailSource, /\.filter\(|findIndex\(/);
   assert.match(detailSource, /src=\{stackLogos\[name\]\}/);
   assert.match(detailSource, /alt=\{name\}/);
   const counts = [7, 8, 6, 5, 5, 5, 5, 7];
   for (const [index, project] of projects.entries()) {
     const tokens = project.stack.split(',').map(s => s.trim());
     assert.equal(tokens.length, counts[index]);
     for (const token of tokens) {
       assert.ok(stackLogos[token], `Missing logo mapping: ${token}`);
       const file = path.join(root, 'public', stackLogos[token]);
       assert.ok(fs.statSync(file).isFile());
       const { info } = await sharp(file).resize({ height: 32 }).png().toBuffer({ resolveWithObject: true });
       assert.equal(info.height, 32);
       assert.ok(info.width > 0);
     }
     const html = fs.readFileSync(path.join(root, '.next/server/app/projects', `${project.slug}.html`), 'utf8');
     const stack = html.match(/<dt[^>]*>\(Stack\)<\/dt><dd><ul[^>]*>(.*?)<\/ul>/s)?.[1];
     assert.ok(stack, `Missing production stack: ${project.slug}`);
     const items = [...stack.matchAll(/<li\b[^>]*title="([^"]+)"[^>]*>(.*?)<\/li>/gs)];
     assert.equal(items.length, counts[index], project.slug);
     assert.deepEqual(items.map(item => item[1]), tokens);
     assert.equal([...stack.matchAll(/<img\b/g)].length, counts[index]);
     for (const [i, item] of items.entries()) {
       assert.match(item[2], new RegExp(`alt="${tokens[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`));
       assert.ok(item[2].includes(`src="${stackLogos[tokens[i]]}"`));
       assert.match(item[2], /height="32"/);
     }
   }
   assert.equal(tools.length % 6, 0);
   assert.equal(tools.length, 24);
   assert.equal(new Set(tools.map(t => t.name)).size, tools.length);
   const original12 = ['Python', 'TensorFlow', 'Keras', 'PyTorch', 'scikit-learn', 'Hugging Face', 'pandas', 'NumPy', 'Jupyter', 'OpenCV', 'Next.js', 'React'];
   const stackTokens = new Set(projects.flatMap(p => p.stack.split(',').map(s => s.trim())));
   for (const [i, tool] of tools.entries()) {
     assert.equal(tool.index, String(i + 1).padStart(2, '0'));
     assert.match(tool.category, /^\((Language|ML|Data|Vision|Audio|Web|Mobile|Cloud)\)$/);
     assert.ok(tool.logo.startsWith('/logos/mono/'), tool.logo);
     assert.ok(fs.statSync(path.join(root, 'public', tool.logo)).isFile(), tool.logo);
     assert.ok(stackTokens.has(tool.name) || original12.includes(tool.name), `Tool not in any stack: ${tool.name}`);
   }
   for (const slug of ['python', 'tensorflow', 'keras', 'pytorch', 'scikitlearn', 'huggingface', 'pandas', 'numpy', 'jupyter', 'opencv', 'nextdotjs', 'react']) {
     assert.ok(fs.readFileSync(path.join(root, 'public/logos/mono', `${slug}.svg`)).equals(execFileSync('git', ['show', `9ac728e:public/logos/${slug}.svg`], { cwd: root })), slug);
   }
   const headLogos = new Set(execFileSync('git', ['ls-tree', '--name-only', 'HEAD', 'public/logos/'], { cwd: root, encoding: 'utf8' }).split('\n').map(f => path.basename(f)));
   for (const name of fs.readdirSync(path.join(root, 'public/logos')).filter(f => /\.(svg|png)$/.test(f))) {
     if (['sqlite.svg', 'chartdotjs.svg', 'cloudflare.svg'].includes(name) && !headLogos.has(name)) continue;
     assert.ok(fs.readFileSync(path.join(root, 'public/logos', name)).equals(execFileSync('git', ['show', `HEAD:public/logos/${name}`], { cwd: root })), name);
   }
   console.log('Showcase checks passed: eight exact projects with FishPro added and Atlas absent, Home mentalys/fishpro/agen-inbox/locus-hotel in standing order and matching featured flags, six preserved objects, approved Agen Inbox gallery6 desktop synthetic/Cloudflare/empty metrics/provenance, full nextProject cycle, metadata, disclosures, assets, complete logos and stable year-descending listing, production li/img counts 7/8/6/5/5/5/5/7, 24 mono toolkit tiles.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
