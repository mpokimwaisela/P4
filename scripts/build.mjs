/* P4 website | Vincenzo Di Perna */
import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, 'dist');
const source = path.join(root, 'src');
const languages = ['en', 'it', 'fr', 'de'];
const routes = ['home', 'project', 'results', 'team', 'contact'];
const art = ['runtime', 'operators', 'algorithms'];
const address = process.argv[2] || process.env.SITE_URL;
const site = address ? new URL(address) : null;
if (site && (!['http:', 'https:'].includes(site.protocol) || site.username || site.password || site.search || site.hash)) {
  throw new Error('Use an HTTP or HTTPS address without credentials, query or fragment.');
}
const base = site ? site.pathname.replace(/\/+$/, '') : '';
if (/[^a-zA-Z0-9._~%/-]/.test(base) || base.includes('//')) {
  throw new Error('Use a plain path such as /research/p4/.');
}
const origin = site ? site.origin + base : '';
const { author } = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));

// Apply the hosting path to local references, including both responsive image sizes.
// Links to other websites open in a new tab. The ↗ icon shows this visually;
// a hidden note tells screen-reader users. Email and on-site links are unchanged.
function newTab(html, lang) {
  const note = `<span class="visually-hidden"> ${escape(content[lang].newTab)}</span>`;
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (whole, attributes, inner) =>
    /\shref="https?:\/\//.test(attributes) && !/\starget=/.test(attributes)
      ? `<a${attributes} target="_blank" rel="noopener">${inner}${note}</a>`
      : whole);
}

function localPaths(html) {
  if (!base) return html;
  return html.replace(/\b(href|src|srcset)="([^"]+)"/g, (attribute, key, value) => {
    const mounted = value.replace(/(^|, )\/(?!\/)/g, (_, start) => start + base + '/');
    return `${key}="${mounted}"`;
  });
}
const grant = 'https://data.snf.ch/grants/grant/215216';
const readJSON = async (file) => JSON.parse(await fs.readFile(path.join(source, 'content', file), 'utf8'));
const publications = await readJSON('publications.json');
const stories = await readJSON('research-stories.json');
const researchMedia = await readJSON('research-media.json');
const people = await readJSON('people.json');
const publicationDetails = await readJSON('publication-details.json');
for (const person of people) {
  if (person.portrait) continue;
  const filename = person.id + '.jpg';
  if (await fs.stat(path.join(source,'assets','people',filename)).catch(()=>null)) person.portrait = filename;
}
const details = Object.fromEntries(await Promise.all(languages.map(async (lang) => [lang, await readJSON('details/' + lang + '.json')])));

const content = Object.fromEntries(await Promise.all(languages.map(async (lang) => [lang, await readJSON(lang + '.json')])));
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const arrow = '<svg class="ui-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M4 4h12v12"/></svg>';
const right = '<svg class="ui-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13m-5-5 5 5-5 5"/></svg>';
const url = (lang, page = 'home') => '/' + lang + '/' + (page === 'home' ? '' : page + '/');
const link = (href, label, className = 'text-link') => `<a class="${className}" href="${escape(href)}">${escape(label)}${/^(https?:|mailto:)/.test(href) ? arrow : right}</a>`;
const authors = (paper, lang) => paper.authors.split(', ').map(name => {
  const person = people.find(person => person.name === name);
  return person ? `<a href="${url(lang,'team')}#${escape(person.id)}">${escape(name)}</a>` : escape(name);
}).join(', ');
const brand = (lang) => `<a class="brand" href="${url(lang)}" aria-label="${escape(content[lang].homeAria)}"><img src="/assets/mark.svg" width="39" height="39" alt=""><span>P4</span></a>`;
const artImage = (name, extra = '') => `<img class="${extra}" src="/assets/${name}.svg" alt="" width="${name === 'hero' ? 605 : 360}" height="${name === 'hero' ? 485 : 220}" ${name === 'hero' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
const icon = (name, className = '') => `<img class="section-icon ${className}" src="/assets/icons/${name}.svg" alt="" width="160" height="160" loading="lazy" decoding="async">`;
const sectionHeading = (kicker, title, name) => `<div class="visual-heading">${icon(name)}<h2>${escape(title)}</h2></div>`;
const illustration = (name, className = '') => {
  const sizes = name === 'processor' ? [640,960] : [400,800];
  return `<img class="illustration ${className}" src="/assets/illustrations/${name}-${sizes[1]}.webp" srcset="/assets/illustrations/${name}-${sizes[0]}.webp ${sizes[0]}w, /assets/illustrations/${name}-${sizes[1]}.webp ${sizes[1]}w" sizes="${name === 'processor' ? '(max-width: 700px) 86vw, 44vw' : '(max-width: 700px) 80vw, 340px'}" width="1280" height="1280" alt="" ${name === 'processor' ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

};
const eyebrow = (text) => `<p class="eyebrow">${escape(text)}</p>`;

function universityLogo(t) {
  return `<a class="unine-link" href="https://www.unine.ch/"><img class="unine-logo" src="/assets/Logo-couleur_700.svg" alt="${escape(t.university)}" width="700" height="350"></a>`;
}

function funderLogo(lang, background) {
  return `<a href="https://www.snf.ch/"><img class="snsf-logo" src="/assets/snsf/${lang}-${background}.svg" alt="${escape(content[lang].funder)}" width="287" height="65"></a>`;
}

function portrait(person, className = '') {
  if (person.id === 'romain-de-laage') return `<span class="portrait-pair ${className}"><img class="person-photo" src="/assets/people/romain-de-laage.jpg" alt="${className === 'roster-portrait' ? '' : escape(person.name)}" width="480" height="540" loading="lazy" decoding="async"><img class="portrait-color" src="/assets/people/${escape(person.portrait)}" alt="" aria-hidden="true" width="480" height="540" loading="lazy" decoding="async"></span>`;
  return person.portrait
    ? `<img class="person-photo ${className}" src="/assets/people/${escape(person.portrait)}" alt="${className === 'roster-portrait' ? '' : escape(person.name)}" width="480" height="540" loading="lazy" decoding="async">`
    : `<span class="portrait-initials ${className}" aria-hidden="true">${escape(person.initials)}</span>`;
}

function header(lang, page, t, languagePage = page) {
  return `<a class="skip-link" href="#content">${escape(t.skip)}</a>
<header class="masthead">
  <div class="wrap masthead-inner">
    <div class="header-identity">${brand(lang)}<span class="brand-description">Practical Privacy-Preserving Processing</span></div>
    <details class="language-switch"><summary aria-label="${escape(t.language)}">${lang.toUpperCase()}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></summary>
    <div>${languages.map((code) => `<a href="${url(code, languagePage)}" lang="${code}" hreflang="${code}" ${lang === code ? 'aria-current="true"' : ''}>${escape(content[code].languageName)}</a>`).join('')}</div></details>
  </div>
</header>
<div class="site-header">
  <div class="wrap header-inner">
<button type="button" class="menu-toggle" data-menu aria-expanded="false" aria-controls="site-nav"><span>${escape(t.menu)}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18M3 17h18"/></svg></button>
<nav id="site-nav" aria-label="${escape(t.nav)}">${routes.map((route) => `<a href="${url(lang, route)}" ${route === page ? 'aria-current="page"' : ''}>${escape(t[route])}</a>`).join('')}</nav>

</div></div>`;
}

const fundingCredit = {
  de: 'Gefördert vom Schweizerischen Nationalfonds',
  en: 'Funded by the Swiss National Science Foundation',
  fr: 'Financé par le Fonds national suisse',
  it: 'Finanziato dal Fondo nazionale svizzero'
};

function footer(lang, t) {
  return `<footer class="site-footer">
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <defs>
        <!-- White lettering on charcoal, retaining the UniNE blue dot. -->
        <filter id="unine-footer" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            1.5 0 -1.5 0 1
            1.5 0 -1.5 0 1
            0.5 0 -0.5 0 1
           -1.1 0  0   1.05 0"/>
        </filter>
      </defs>
    </svg>
    <div class="wrap footer-row">
      <div class="institution-logos">${universityLogo(t)}${funderLogo(lang,'dark')}</div>
      <span>© ${new Date().getFullYear()} P4</span>
      ${link(grant,t.grant+' 215216')}
    </div>
  </footer><a href="#top" class="back-to-top" data-scroll-top aria-label="${escape(t.back)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18V6m-5 5 5-5 5 5"/></svg></a>`;
}

function instituteLink(lang) {
  return `<a class="iiun-link" href="https://www.unine.ch/iiun/en/">${escape(content[lang].department)} ${arrow}</a>`;
}
function home(lang, t) {
  const overview = t.overview;
  const projectName = 'Practical Privacy-Preserving Processing (P4)';
  const projectUrl = url(lang,'project');
  const selected = ['hyppocomp','impir','blindex'].map(id => publications.find(p => p.id === id));
  return `<div class="wrap overview-grid">
    <section>
      <h1>${escape(overview.about)}</h1>
      <p>${escape(overview.motivation)}</p>
      <p>${escape(overview.approach).replace(projectName, `<strong>${projectName}</strong>`)}</p>
      ${link(projectUrl,t.explore)}
    </section>
    <section>
      <h2>${escape(overview.objectives)}</h2>
      <div class="objectives">${t.packages.map((wp,i)=>`<a href="${projectUrl}#wp${i+1}"><small>WP${i+1}</small><strong>${escape(wp.name)}</strong><p>${escape(wp.goal)}</p>${right}</a>`).join('')}</div>
      ${link(projectUrl+'#work-packages',overview.work)}
    </section>
  </div>
  <div class="grant-strip wrap">
    <dl>
      <div><dt>${escape(t.period)}</dt><dd>2024–2028</dd></div>
      <div><dt>${escape(t.funding)}</dt><dd>CHF 842’580</dd></div>
      <div><dt>${escape(t.host)}</dt><dd>${universityLogo(t)}</dd></div>
      <div><dt>${link(grant,t.grant+' 215216')}</dt><dd>${funderLogo(lang,'light')}</dd></div>
    </dl>
  </div>
  <section class="wrap highlights">
    <div class="overview-heading"><h2>${escape(overview.selected)}</h2>${link(url(lang,'results'),t.allResults)}</div>
    ${selected.map(paper=>publicationEntry(lang,t,paper,true)).join('')}
  </section>
  <section class="wrap researchers">
    <div class="overview-heading"><h2>${escape(overview.team)}</h2>${link(url(lang,'team'),t.viewTeam)}</div>
    <div class="team-roster">${people.map(person=>`<a href="${url(lang,'team')}#${person.id}"><span class="roster-frame">${portrait(person,'roster-portrait')}</span><span><strong>${escape(person.name)}</strong><span>${escape(t[person.role === 'formerPostdoc' ? 'formerResearcher' : person.role])}</span></span></a>`).join('')}</div>
  </section>`;
}

function pageIntro(t, title, lead, image) {
  return `<section class="wrap page-intro">
    <div>
    <h1>${escape(title)}</h1>${lead ? `<p>${escape(lead)}</p>` : ''}</div>
    <div class="intro-art">${image==='runtime'?artImage(image):icon(image)}</div>
  </section>`;
}

function workPackage(lang, t, wp, index) {
  const id = 'wp' + (index + 1);
  const papers = publications.filter(p => p.area.split(' · ').includes(id.toUpperCase()));
  const methods = t[['runtimeMethods','operatorMethods','algorithmMethods'][index]];
  const examples = new Map(papers.map(p => [p.title.split(':')[0], p.id]));
  const linkExamples = text => escape(text).replace(/[A-Za-z]+(?:-[A-Za-z]+)*/g, name =>
    examples.has(name) ? `<a href="${url(lang,'research/'+examples.get(name))}">${name}</a>` : name);
  return `<article class="package-study" id="${id}">
    <div class="study-mark"><span>${id.toUpperCase()}</span>${studySymbol(index)}</div>
    <h2>${escape(wp.name)}</h2>
      <p>${linkExamples(wp.detail)}</p>
      <details>
        <summary aria-label="${id.toUpperCase()} · ${escape(t.relatedPapers)} (${papers.length})">
          ${escape(t.relatedPapers)}<span class="paper-count">${papers.length}</span><span aria-hidden="true">+</span>
        </summary>
        <div class="study-panel">
        <p>${linkExamples(methods)}</p>
        <div class="package-papers">
          ${papers.map(p=>`<div>
            <time>${p.year}</time>
            <a href="${url(lang,'research/'+p.id)}">${escape(p.title)}</a>
            ${p.open ? link(p.open,t.paperLabel) : link(url(lang,'research/'+p.id),t.details)}
          </div>`).join('')}
        </div>
        </div>
      </details>
  </article>`;
}

function studySymbol(index) {
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  const marks = [
    repeat(7,i=>`<rect x="${-35+i*4}" y="${-35+i*4}" width="${70-i*8}" height="${70-i*8}" transform="rotate(${i*7})"/>`) + '<rect x="-6" y="-6" width="12" height="12" fill="currentColor"/>',
    repeat(49,i=>`<rect x="${i%7*11-36}" y="${Math.floor(i/7)*11-36}" width="6" height="6" fill="${i%8===0 || i%8===1 ? 'currentColor':'none'}"/>`),
    repeat(12,i=>`<circle cx="${i*4-22}" r="29"/>`)
  ];
  return `<svg viewBox="-54 -42 108 84" fill="none" stroke="currentColor" aria-hidden="true">${marks[index]}</svg>`;
}

function researchTimeline(timeline) {
  return `<section class="research-timeline" id="evaluation" aria-labelledby="timeline">
    <h2 id="timeline">${escape(timeline.title)}</h2>
    <ol>${Object.entries(timeline.years).map(([year, milestone]) => `<li>
      <h3><time datetime="${year}">${year}</time></h3>
      <p>${escape(milestone)}</p>
    </li>`).join('')}</ol>
  </section>`;
}

function project(lang, t) {
  const d = details[lang];
  return `<section class="wrap programme-intro" id="approach">
    <div><h1>${escape(t.projectTitle)}</h1>
    ${link(grant+'/summary?tab=abstract',t.record)}</div>
    <p>${escape(t.projectLead)}</p>
  </section>
  <section class="wrap programme" id="work-packages" aria-label="${escape(d.narrative.workPackages)}">
    <div class="research-map">
      ${t.packages.map((wp,i)=>workPackage(lang,t,wp,i)).join('')}
    </div>
    ${workPackageLinks(t.diagram)}
    ${researchTimeline(t.timeline)}
  </section>`;
}

function workPackageLinks(g) {
  return `<section class="wp-links" id="overview" aria-labelledby="connections-title">
    <h2 id="connections-title">${escape(g.title)}</h2>
    <div class="wp-triangle">
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M200 12 L80 188"/><path d="M80 188 H340"/><path d="M320 188 L200 12"/>
      </svg>
      ${g.names.map((name,i)=>`<a href="#wp${i+1}"><b>WP${i+1}</b>${escape(name)}</a>`).join('')}
    </div>
    <ul>${g.edges.map((edge,i)=>`<li><strong>WP${i+1} + WP${(i+1)%3+1}</strong><span>${escape(edge)}</span></li>`).join('')}</ul>
  </section>`;
}

function paperCode(paper) {
  return paper.artifact?.code || (paper.id === 'pim' ? 'https://github.com/Yuhala/pim-benchmarks' : null);
}

function summaryMarkup(summary) {
  if (!Array.isArray(summary)) return `<p>${escape(summary)}</p>`;
  return summary.map(({label, text}) =>
    `<p><strong>${escape(label)}</strong> ${escape(text)}</p>`
  ).join('');
}

function paperLink(paper, label, ui, className = 'text-link') {
  return paper.open ? link(paper.open,label,className)
    : `<span class="paper-pending" role="link" aria-disabled="true">${escape(ui.pendingLink)}</span>`;
}

function paperActions(lang, paper, featured = false) {
  const t=content[lang], ui=publicationDetails[lang], code=paperCode(paper);
  return `${paperLink(paper,t.paperLabel,ui)}
        ${code ? link(code,t.codeLabel) : ''}
        ${featured ? '' : `<a class="text-link" href="/assets/${paper.id}.bib" download>BibTeX<svg class="ui-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v11m-5-5 5 5 5-5M3 14v4h14v-4"/></svg></a>`}`;
}

function publicationEntry(lang, t, paper, featured = false) {
  const ui = publicationDetails[lang];
  const summary = t.paperSummaries[paper.id] || ui[paper.id];
  const study = url(lang, 'research/' + paper.id);
  return `<article class="paper" data-code="${Boolean(paperCode(paper))}" data-paper-year="${paper.year}" data-paper-wp="${escape(paper.area)}" id="${paper.id}">
    <div class="paper-year">${paper.year}<span>${escape(paper.venue)}</span></div>
    <div>
      <details class="paper-summary">
        <summary title="${escape(t.summaryLabel)}"><h3 class="paper-title">${escape(paper.title)}</h3></summary>
        ${summaryMarkup(summary)}
      </details>
      <p class="authors">${authors(paper,lang)}</p>
      ${featured ? '' : `<p class="citation-venue">${escape(paper.area)}</p>`}
      <div class="paper-links">
        ${paperActions(lang,paper,featured)}
        ${link(study,t.details)}
      </div>
    </div>
  </article>`;
}

function results(lang, t) {
  const d = details[lang];
  const years = [...new Set(publications.map(p=>p.year))].sort((a,b)=>b-a);
  return `<section class="wrap section publication-list" id="publications">
    <div class="list-heading">
      <h1>${escape(t.results)} <span class="publication-count" aria-live="polite" data-paper-count>(${publications.length})</span></h1>
      <a class="text-link" href="/assets/p4-publications.bib" download>${escape(d.downloadBib)}<svg class="ui-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v11m-5-5 5 5 5-5M3 14v4h14v-4"/></svg></a>
    </div>
  <form class="results-filters" data-paper-filters role="search">
    <label class="paper-search">
      <svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
      <input type="search" data-paper-search name="q" autocomplete="off" aria-label="${escape(d.searchPapers)}" placeholder="${escape(d.searchPapers)}">
    </label>
      <select aria-label="${escape(t.filter)}" data-year-filter name="year"><option value="all">${escape(t.allYears)}</option>${years.map(year=>`<option value="${year}">${year}</option>`).join('')}</select>
      <select aria-label="${escape(d.filterWP)}" data-wp-filter name="wp"><option value="all">${escape(d.allWPs)}</option>${[1,2,3].map(n=>`<option value="WP${n}">WP${n}</option>`).join('')}</select>
    <select class="paper-sort" name="sort" aria-label="${escape(d.sortPapers)}">
      <option value="newest">${escape(d.newest)}</option>
      <option value="oldest">${escape(d.oldest)}</option>
      <option value="title">${escape(d.alphabetical)}</option>
    </select>
    <div class="filter-status">
      <label><input type="checkbox" name="hasCode"> ${escape(d.hasCode)}</label>
      <button type="reset" class="filter-reset" hidden>${escape(d.clearFilters)}</button>
    </div>
  </form>
  <p class="empty-results" data-paper-empty hidden role="status">${escape(d.noResults)}</p>
  <div class="publications">${publications.map(paper=>publicationEntry(lang,t,paper)).join('')}</div>
  </section>`;
}

// Doctoral researchers show their main work packages (people.json "workPackages"),
// or otherwise those of their own papers, linked to the Project page.
function workPackagesOf(person) {
  const papers = publications.filter(p => p.authors.split(', ').includes(person.name));
  return person.workPackages || [...new Set(papers.flatMap(p => p.area.split(' · ')))].sort();
}

function memberFocus(person, papers, t, lang) {
  if (person.role !== 'student') return '';
  const wps = workPackagesOf(person);
  if (!wps.length) return '';
  return `<ul class="member-focus">${wps.map(wp => {
    const index = Number(wp.slice(2)) - 1;
    return `<li><a href="${url(lang,'project')}#${wp.toLowerCase()}">${escape(wp)} · ${escape(t.packages[index].short)}</a></li>`;
  }).join('')}</ul>`;
}

// Name a profile link after where it leads.
function profileLabel(href, t) {
  const host = new URL(href).hostname;
  if (host.endsWith('unine.ch')) return t.uniProfile;
  if (host === 'dblp.org') return 'DBLP';
  if (host === 'github.com') return 'GitHub';
  return t.website;
}

function personCard(person, t, lang) {
  const papers = publications.filter(p => p.authors.split(', ').includes(person.name));
  // The PI and the advisor co-author every paper, so their cards skip the publication list.
  const leads = person.role === 'pi' || person.role === 'advisor';
  const bio = person.bio?.[lang] || details[lang].biographies[people.indexOf(person)];
  return `<article class="member" id="${person.id}">
    <div class="member-head">
      <div class="member-photo">${portrait(person)}</div>
      <div><h3>${escape(person.name)}</h3><span>${escape(t[person.role])}${person.since ? ` · ${escape(t.since)} ${person.since}` : ''}</span>${memberFocus(person, papers, t, lang)}</div>
    </div>
    <p class="person-bio">${escape(bio)}</p>
    <div class="member-profiles">
      ${link(person.profile,profileLabel(person.profile,t))}
      ${person.scholar ? link(person.scholar,'Google Scholar'):''}
      ${person.orcid ? link(person.orcid,'ORCID'):''}
    </div>
    ${papers.length && !leads ? `<details class="member-work">
      <summary>${escape(t.results)}<span aria-hidden="true">+</span></summary>
      <ul>${papers.map(p=>`<li>
        <div><time>${p.year}</time> · ${escape(p.venue)} · ${p.area.split(' · ').map(wp=>`<a href="${url(lang,'project')}#${wp.toLowerCase()}">${escape(wp)}</a>`).join(' · ')}</div>
        <a href="${url(lang,'research/'+p.id)}">${escape(p.title)}</a>
      </li>`).join('')}</ul>
    </details>`:''}
  </article>`;
}

function team(lang, t) {
  const group = (title,members) => `<section class="member-group">
    <h2>${escape(title)}</h2>
    <div class="member-list">${members.map(person=>personCard(person,t,lang)).join('')}</div>
  </section>`;
  return `<div class="wrap team-directory">
    <h1>${escape(t.teamTitle)}</h1>
    <p>${escape(t.teamLead).replace(escape(t.teamDepartment),`<a href="https://www.unine.ch/iiun/en/">${escape(t.teamDepartment)}</a>`)}</p>
    ${group(t.leadership,people.filter(p=>!p.former&&p.role!=='student'))}
    ${group(t.doctoral,people.filter(p=>!p.former&&p.role==='student')
      .sort((a,b)=>(workPackagesOf(a)[0]||'WP9').localeCompare(workPackagesOf(b)[0]||'WP9')))}
    ${group(t.formerMembers,people.filter(p=>p.former))}
  </div>`;
}

function contact(lang, t) {
  const d = details[lang];
  const contacts = people.filter(p => p.email);
  const recipients = contacts.map(p => p.email).join(',');
  const mailto = subject => 'mailto:' + recipients + '?subject=' + encodeURIComponent(subject);
  const address = 'Rue Emile-Argand 11, 2000 Neuchâtel, Switzerland';
  return `<div class="wrap contact-page">
    <h1>${escape(t.contactTitle)}</h1>
    <p class="contact-lead">${escape(t.contactLead)}</p>
    <section class="contact-enquiries" aria-labelledby="enquiries-title">
      <h2 id="enquiries-title">${escape(d.contactGuideTitle)}</h2>
      <p class="contact-guide">${escape(d.contactGuideText)}</p>
      <ul class="contact-topics">${d.contactTopics.map(topic => `<li><a href="${escape(mailto(topic.subject))}">
        <strong>${escape(topic.title)}</strong>
        <span>${escape(topic.text)}</span>
        <em>${escape(t.writeEmail)}${right}</em>
      </a></li>`).join('')}</ul>
      <div class="contact-people">${contacts.map(person => `<article class="contact-card">
        <h3><a href="${url(lang,'team')}#${escape(person.id)}">${escape(person.name)}</a></h3>
        <p class="contact-role">${escape(t[person.role])}</p>
        <a class="contact-email" href="mailto:${escape(person.email)}">${escape(person.email)}</a>
        <div class="contact-actions"><button type="button" class="copy-email" data-copy-email="${escape(person.email)}" data-success="${escape(d.copiedEmail)}" data-failure="${escape(d.copyUnavailable)}">${escape(d.copyEmail)}</button><span class="copy-status" role="status" data-copy-status></span></div>
      </article>`).join('')}</div>
    </section>
    <div class="contact-info">
      <section aria-labelledby="address-title">
        <h2 id="address-title">${escape(t.address)}</h2>
        <p><a href="https://www.unine.ch/iiun/en/">${escape(t.department)}</a><br>${escape(t.faculty)}<br>${escape(t.university)}<br>Rue Emile-Argand 11<br>2000 Neuchâtel<br>${escape(t.country)}</p>
        ${link('https://www.openstreetmap.org/search?query=' + encodeURIComponent(address), t.mapLink)}
      </section>
    </div>
  </div>`;
}
function paperFigure(lang, id, key, caption) {
  const media = researchMedia[id], t = content[lang];
  const src = '/assets/research/' + media[key];
  const credit = media[key+'Credit'];
  return `<figure class="record-figure">
    <a class="figure-zoom" href="${src}" aria-label="${escape(t.figureFullSize+' · '+credit)}">
      <img src="${src}" alt="${escape(caption)}" ${key==='figure'?'loading="lazy"':''} decoding="async">
      <span aria-hidden="true">⤢</span>
    </a>
    <figcaption>${link(media[key+'Source'],credit)} <a href="${escape(media.license)}">CC BY 4.0</a></figcaption>
  </figure>`;
}

function researchPage(lang, id) {
  const t = content[lang], ui = stories[lang].ui, record = publicationDetails[lang];
  const paper = publications.find(p=>p.id===id), story = stories[lang][id];
  const media = researchMedia[id];
  const summary = t.paperSummaries[id] || record[id];
  const areas = paper.area.split(' · ');
  const related = publications.filter(p=>p.id!==id && p.area.split(' · ').some(area=>areas.includes(area)));
  const disclosure = (title,body) => `<details><summary>${escape(title)}<span aria-hidden="true">+</span></summary>${body}</details>`;
  return `<article class="wrap paper-record">
    <header>
      <div class="record-meta">
        <a href="${url(lang,'results')}#${id}">← ${escape(t.resultsTitle)}</a>
        <span>${paper.doi ? `<a href="${escape(paper.doi)}" title="${escape(t.publisher)}">${escape(paper.venue)}</a>` : escape(paper.venue)} · ${paper.year}</span>
        ${areas.map(area=>`<a href="${url(lang,'project')}#${area.toLowerCase()}">${escape(area)}</a>`).join('')}
      </div>
      <h1>${escape(paper.title)}</h1>
      <p class="research-authors">${authors(paper,lang)}</p>
      <div class="paper-links">${paperActions(lang,paper)}</div>
      ${paper.status && paper.status!=='published' ? `<div class="record-status">${escape(record[paper.status])} ${paper.sourceUrl?link(paper.sourceUrl,record.source):''}</div>`:''}
    </header>
    <div class="record-columns">
      <div class="${media?'record-summary':'record-pair'}">${summary.map(part=>`<section><h2>${escape(part.label)}</h2><p>${escape(part.text)}</p></section>`).join('')}
      ${media ? disclosure(ui.approach,`<p>${escape(story.context)}</p><ol>${story.steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ol>`):''}
      </div>
      ${media ? paperFigure(lang,id,'hero',story.context):''}
    </div>
    <section class="record-results">
      <h2>${escape(ui.insights)}</h2>
      <div class="record-numbers">
        <strong>${escape(story.highlight.value)}</strong>
        <span>${escape(story.highlight.label)}</span>
      </div>
      <div class="record-columns">
        <div class="record-findings${media?'':' record-pair'}">
          ${story.findings.map(text=>`<p>${escape(text)}</p>`).join('')}
          ${story.method ? disclosure(ui.method,`<p>${escape(story.method)}</p>`):''}
          ${story.limits ? disclosure(ui.limits,`<p>${escape(story.limits)}</p>`):''}
        </div>
        ${media ? `<div>${paperFigure(lang,id,'figure',story.figure)}<p class="figure-note">${escape(story.figure)}</p></div>`:''}
      </div>
    </section>
    ${related.length ? `<section class="record-related"><h2>${escape(details[lang].relatedWork)}</h2>
      ${related.map(p=>`<a href="${url(lang,'research/'+p.id)}"><time>${p.year}</time><span>${escape(p.title)}</span>${right}</a>`).join('')}
    </section>`:''}
    ${media?`<dialog aria-label="${escape(t.figureFullSize)}"><form method="dialog"><a>${escape(t.figureFullSize)}${arrow}</a><button aria-label="${escape(t.closeFigure)}">×</button></form><img alt=""></dialog>`:''}
  </article>`;
}

const renderers = { home, project, results, team, contact };
function document(lang, page) {
  const t = content[lang];
  const researchId = page.startsWith('research/') ? page.slice(9) : null;
  const title = 'P4 - ' + (researchId ? publications.find(p=>p.id===researchId).title : t[page]);
  const description = researchId ? publications.find(p=>p.id===researchId).title : t[page === 'home' ? 'heroCopy' : page + 'Lead'];
  const structured = { '@context': 'https://schema.org', '@type': 'ResearchProject', name: 'P4: Practical Privacy-Preserving Processing', url: site ? origin + url(lang) : undefined, description, startDate: '2024-02-01', endDate: '2028-01-31', identifier: '215216', funder: { '@type': 'Organization', name: 'Swiss National Science Foundation', url: 'https://www.snf.ch/' }, parentOrganization: { '@type': 'CollegeOrUniversity', name: 'University of Neuchâtel', url: 'https://www.unine.ch/' } };
  return localPaths(`<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="author" content="${escape(author)}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#ffffff"><title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">${site ? `<link rel="canonical" href="${origin + url(lang, page)}">` : ''}${languages.map((code) => `<link rel="alternate" hreflang="${code}" href="${origin + url(code, page)}">`).join('')}<meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="website">${site ? `<meta property="og:url" content="${origin + url(lang, page)}">` : ''}<script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script>
  <script src="/app.js" defer></script>
</head>
<body id="top" class="page-${page}">${header(lang, researchId ? 'results' : page, t, page)}<main id="content" tabindex="-1">${researchId ? researchPage(lang,researchId) : renderers[page](lang, t)}</main>${footer(lang, t)}
</body>
</html>\n`);
}

await fs.rm(output, { recursive: true, force: true });
await fs.mkdir(output, { recursive: true });
await fs.cp(path.join(source, 'assets'), path.join(output, 'assets'), {
  recursive: true,
  filter: file => path.basename(file) !== 'manifest.json'
});
await fs.copyFile(path.join(source, 'style.css'), path.join(output, 'style.css'));
await fs.copyFile(path.join(source, 'app.js'), path.join(output, 'app.js'));
// Harmonize the hardware illustrations with the department palette.
for (const name of ['hero', ...art]) {
  const svg = await fs.readFile(path.join(source, 'assets', name + '.svg'), 'utf8');
  const themed = svg.replace(/#[0-9a-f]{6}/gi, (hex) => {
    const rgb = [1, 3, 5].map((n) => parseInt(hex.slice(n, n + 2), 16) / 255);
    const light = (Math.max(...rgb) + Math.min(...rgb)) / 2;
    if (Math.max(...rgb) - Math.min(...rgb) < 0.025) return hex;
    return `hsl(100 32% ${(light * 100).toFixed(1)}%)`;
  });
  await fs.writeFile(path.join(output, 'assets', name + '.svg'), themed);
}
for (const lang of languages) {
  for (const page of routes) {
    const directory = path.join(output, lang, page === 'home' ? '' : page);
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, 'index.html'), newTab(document(lang, page), lang));
  }
}
for (const lang of languages) {
  for (const paper of publications) {
    const dir = path.join(output, lang, 'research', paper.id);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, 'index.html'), newTab(document(lang, 'research/' + paper.id), lang));
  }
}
await fs.writeFile(path.join(output, 'index.html'), newTab(document('en', 'home'), 'en'));
function bibAuthor(name) {
  // Keep the family-name particle together in BibTeX's family, given form.
  if (name === 'Romain de Laage') return 'de Laage, Romain';
  const space = name.lastIndexOf(' ');
  return space < 0 ? name : name.slice(space + 1) + ', ' + name.slice(0, space);
}

function bibEntry(paper) {
  const proceedings = paper.proceedings;
  const citationUrl = paper.doi || paper.open || paper.sourceUrl;
  const fields = [
    ['title', '{' + paper.title + '}'],
    ['author', paper.authors.split(', ').map(bibAuthor).join(' and ')],
    ['year', paper.year],
    ['booktitle', proceedings?.booktitle || paper.venue],
    ...(proceedings ? [['pages', proceedings.pages], ['publisher', proceedings.publisher]] : []),
    ...(paper.doi ? [['doi', paper.doi.replace('https://doi.org/','')]] : []),
    ...(citationUrl ? [['url', citationUrl]] : []),
    ...(paper.status && paper.status !== 'published' ? [['note', publicationDetails.en[paper.status]]] : [])
  ];
  return `@inproceedings{p4-${paper.id}-${paper.year},\n` + fields.map(([key,value]) => `  ${key} = {${value}}`).join(',\n') + '\n}';
}
const citations = publications.map(bibEntry);
for (const [index, paper] of publications.entries()) {
  await fs.writeFile(path.join(output, 'assets', paper.id + '.bib'), citations[index] + '\n');
}
await fs.writeFile(path.join(output, 'assets', 'p4-publications.bib'), citations.join('\n\n') + '\n');

await fs.writeFile(path.join(output, '404.html'), localPaths(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="author" content="${escape(author)}">
  <meta name="viewport" content="width=device-width, initial-scale=1"><title>P4 - Page unavailable</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
<main class="wrap section">${eyebrow('P4 / 404')}<h1>Page unavailable</h1>
    <p class="measure">The address may have changed.</p>${link('/en/', 'Go to P4 home', 'button primary')}</main>
</body>
</html>`));
if (site) await fs.writeFile(path.join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${languages.flatMap((lang) => [...routes, ...publications.map(p=>'research/'+p.id)].map((page) => `<url><loc>${origin + url(lang, page)}</loc></url>`)).join('')}</urlset>\n`);
await fs.writeFile(path.join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (site ? 'Sitemap: ' + origin + '/sitemap.xml\n' : ''));
await fs.writeFile(path.join(output, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; object-src \'none\'; base-uri \'self\'; frame-ancestors \'none\'\n');
console.log(`Built ${languages.length * (routes.length + publications.length)} translated pages, home entry, 404 and assets.`);

