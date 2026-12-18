// P4 website | Vincenzo Di Perna
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const read = file => fs.readFile(path.join(dist, file), 'utf8');
const data = async file => JSON.parse(await fs.readFile(path.join(root, 'src/content', file + '.json'), 'utf8'));
const papers = await data('publications');
const people = await data('people');
const media = await data('research-media');
const languages = ['en', 'fr', 'de', 'it'];
const routes = ['', 'project/', 'results/', 'team/', 'contact/', ...papers.map(p => 'research/' + p.id + '/')];
const home = await read('index.html');
const base = home.match(/href="([^"]*)\/style\.css"/)[1];
const files = new Set();
const pages = new Map();

function compareKeys(reference, value, key) {
  if (typeof reference === 'string') {
    assert.ok(typeof value === 'string' && value.trim(), 'Missing translation in ' + key);
    return;
  }
  if (reference && typeof reference === 'object') {
    assert.deepEqual(Object.keys(value).sort(), Object.keys(reference).sort(), key);
    for (const field in reference) compareKeys(reference[field], value[field], key + '.' + field);
  }
}

async function checkLink(target, file) {
  if (/^(https:|mailto:)/.test(target)) return;
  const [pathname, id] = target.split('#');
  assert.ok(!pathname || pathname.startsWith(base + '/'), file + ' invalid local path ' + target);
  let name = pathname ? pathname.slice(base.length + 1) : file;
  if (!name || name.endsWith('/')) name += 'index.html';
  if (!files.has(name)) {
    const stat = await fs.stat(path.join(dist, name));
    assert.ok(stat.isFile() && stat.size, 'Missing or empty file ' + name);
    files.add(name);
  }
  if (id) assert.ok(pages.get(name)?.has(id), file + ' missing target ' + target);
}

const english = await data('en');
const details = await data('details/en');
const stories = await data('research-stories');
const publicationText = await data('publication-details');
const bibliography = await read('assets/p4-publications.bib');
for (const paper of papers) {
  const citation = await read('assets/' + paper.id + '.bib');
  assert.ok(citation.startsWith('@inproceedings{p4-' + paper.id + '-' + paper.year + ','), paper.id);
  assert.ok(bibliography.includes(citation) && citation.match(/@inproceedings/g).length === 1, paper.id);
  assert.ok(bibliography.includes('@inproceedings{p4-' + paper.id + '-' + paper.year + ','), paper.id);
  if (paper.doi) {
    assert.match(paper.proceedings.pages, /^\d+--\d+$/);
    for (const [field, value] of Object.entries(paper.proceedings)) {
      assert.ok(value && citation.includes(field + ' = {' + value + '}'), paper.id + ' ' + field);
    }
    assert.ok(citation.includes('doi = {' + paper.doi.slice(16) + '}'), paper.id);
    assert.ok(citation.includes('url = {' + paper.doi + '}'), paper.id);
  } else {
    assert.ok(citation.includes('note = {' + publicationText.en[paper.status] + '}'), paper.id);
  }
}
for (const person of people) {
  if (!person.publications) continue;
  const ids = papers.filter(p => p.authors.split(', ').includes(person.name)).map(p => p.id);
  assert.deepEqual(ids.sort(), person.publications.sort(), person.name + ' publication list');
}
const documents = new Map([['index.html', home], ['404.html', await read('404.html')]]);
for (const lang of languages) {
  compareKeys(english, await data(lang), lang);
  compareKeys(details, await data('details/' + lang), lang + '.details');
  compareKeys(stories.en, stories[lang], lang + '.stories');
  compareKeys(publicationText.en, publicationText[lang], lang + '.publicationText');
  for (const route of routes) {
    const file = lang + '/' + route + 'index.html';
    const html = await read(file);
    documents.set(file, html);
    assert.ok(html.includes('<html lang="' + lang + '">'), file);
    const id = route.split('/')[1];
    if (route.startsWith('research/')) {
      const findings = stories[lang][id]?.findings;
      assert.ok(findings?.length && findings.every(text => typeof text === 'string' && text.trim()), file + ' missing findings');
      assert.ok(html.includes('class="record-results"'), file + ' missing results section');
    }
    if (media[id]) {
      for (const key of ['hero', 'figure', 'heroSource', 'figureSource', 'license']) {
        assert.ok(html.includes(media[id][key]), file + ' missing ' + key);
      }
    }
  }
  const results = documents.get(lang + '/results/index.html');
  for (const paper of papers) {
    assert.ok(results.includes('id="' + paper.id + '"'), paper.id);
    assert.ok(results.includes('<option value="' + paper.year + '">'), String(paper.year));
  }
  const team = documents.get(lang + '/team/index.html');
  for (const person of people) {
    const member = team.split(`id="${person.id}"`)[1]?.split('</article>')[0];
    assert.ok(member?.includes(person.name), person.name);
    // The PI and the advisor co-author every paper, so their cards list none.
    const listsPapers = person.role !== 'pi' && person.role !== 'advisor';
    for (const paper of papers) {
      assert.equal(member.includes(`/research/${paper.id}/`), listsPapers && paper.authors.split(', ').includes(person.name), person.name + ' / ' + paper.id);
    }
    if (person.portrait) assert.ok(team.includes('/assets/people/' + person.portrait), person.name);
  }
}

// Collect all IDs before checking links between pages.
for (const [file, html] of documents) {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  pages.set(file, new Set(ids));
  assert.equal(pages.get(file).size, ids.length, file + ' duplicate ID');
  assert.equal((html.match(/<h1[> ]/g) || []).length, 1, file + ' heading');
  assert.doesNotMatch(html, /undefined|="null"|\[object Object\]|<img[^>]+src="https?:/i, file);
  const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/);
  if (file !== '404.html') assert.equal(JSON.parse(json[1]).identifier, '215216');
}
for (const [file, html] of documents) {
  for (const [, target] of html.matchAll(/\s(?:src|href)="([^"]*)"/g)) await checkLink(target, file);
  for (const [, list] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const item of list.split(',')) await checkLink(item.trim().split(/\s+/)[0], file);
  }
}
for (const [, asset] of (await read('style.css')).matchAll(/url\(['"]?([^'")]+)/g)) {
  await checkLink(base + '/' + asset, 'style.css');
}
if (home.includes('rel="canonical"')) {
  const sitemap = await read('sitemap.xml');
  const links = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(links).size, routes.length * languages.length);
  for (const link of links) await checkLink(new URL(link).pathname, 'sitemap.xml');
}
console.log('Checked ' + pages.size + ' HTML files, local links, assets, translations and bibliography.');
