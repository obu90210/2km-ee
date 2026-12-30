// Cross-check the independently consumed forms of the public portfolio.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assetIgnore, publicFileForPath } from './public-files.mjs';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const html = read('index.html'), llms = read('llms.txt');
const text = value => value.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const collection = graph.find(x => x['@type'] === 'CollectionPage');
const projects = collection.mainEntity.itemListElement;
const service = graph.find(x => x['@type'] === 'Service');
assert.ok(service, 'A declared service describes the visible engagement');
assert.equal(service.provider['@id'], graph.find(x => x['@type'] === 'Person')['@id'], 'Service attribution');
assert.equal(service.url, 'https://2km.ee/#work-together', 'Canonical service link');
for (const field of ['name', 'description']) {
  const visible = html.match(new RegExp(`data-service-${field}>([\\s\\S]*?)</(?:h2|p)>`));
  assert.ok(visible, 'Visible service ' + field);
  assert.equal(text(visible[1]), service[field], 'Service ' + field + ' agrees with visible copy');
  assert.ok(llms.includes(service[field]), 'Plain-text service ' + field);
}
assert.doesNotMatch(html, /class="(?:section-no|eyebrow|evidence-kicker)"/, 'Headings stand on their own');
const entries = [...html.matchAll(/<details class="entry" data-cat="([^"]+)" id="([^"]+)">([\s\S]*?)<\/details>/g)];
assert.equal(entries.length, projects.length);
assert.equal(projects.length, collection.mainEntity.numberOfItems);
const plain = llms.replace(/\r\n/g, '\n');
for (const [i, entry] of entries.entries()) {
  const item = projects[i].item;
  assert.equal(projects[i].position, i + 1);
  assert.equal(item.url, 'https://2km.ee/#' + entry[2]);
  for (const [selector, value] of [['name', item.name], ['desc', item.headline]]) {
    assert.equal(text(entry[3].match(new RegExp(`<span class="${selector}">([\\s\\S]*?)</span>`))[1]), value, item.name);
  }
  assert.equal(text(entry[3].match(/<div class="detail"><p>([\s\S]*?)<\/p>/)[1]), item.description, item.name);
  assert.ok(llms.includes(item.headline + '. ' + item.description), 'Plain-text description: ' + item.name);
  const status = entry[3].match(/<span class="status [^"]+">([^<]+)<time class="status-date" datetime="(\d{4}-\d{2}(?:-\d{2})?)">([^<]+)<\/time><\/span>/);
  assert.ok(status, 'Project status has its own snapshot date: ' + item.name);
  const [label, date, dateText] = status.slice(1);
  const dateFormat = { timeZone: 'UTC', month: 'long', year: 'numeric', ...(date.length > 7 && { day: 'numeric' }) };
  const firstDay = date.length > 7 ? date : `${date}-01`;
  assert.equal(dateText, 'as of ' + new Intl.DateTimeFormat('en-GB', dateFormat).format(new Date(firstDay)), item.name);
  const qualifiedStatus = `${label.trim()} ${dateText}`;
  assert.equal(qualifiedStatus, item.creativeWorkStatus, item.name);
  const plainProject = plain.split(`### [${item.name}](${item.url})\n\n`)[1];
  assert.equal(plainProject?.split('\n', 1)[0].split(' | ')[1], qualifiedStatus, 'Plain-text status and date: ' + item.name);
}
const connector = projects.find(({ item }) => item.url.endsWith('#astromech-link')).item;
const checks = html.match(/<section [^>]*id="erp-checks"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert.ok(checks && html.includes('href="#erp-checks"'), 'ERP checks link and examples');
for (const count of ['53 built-in analyses', '867 reports', '58 ERP modules', '16 areas']) {
  assert.ok(text(checks).includes(count) && connector.description.includes(count), 'ERP connector coverage: ' + count);
}
assert.equal((checks.match(/<summary>/g) ?? []).length, 4, 'Four ERP questions');
const offerOpening = html.match(/<p class="offer-intro"[^>]*>[\s\S]*?<ol class="pilot-steps">/)?.[0];
assert.ok(offerOpening?.includes('href="mailto:kaupo@2km.ee"') && offerOpening.includes('href="#trail-find-knowledge"'), 'Pilot opening offers email and related work');
const filters = [...html.matchAll(/<option value="(\w*)">[^<]+ \((\d+)\)<\/option>/g)];
assert.deepEqual(filters.map(m => m[1]).sort(), ['', ...new Set(entries.map(e=>e[1]))].sort());
for (const [, category, count] of filters) {
  assert.equal(Number(count), category ? entries.filter(e => e[1] === category).length : entries.length, category);
}
const site = graph.find(x => x['@type'] === 'WebSite');
assert.equal(text(html.match(/<title>(.+?)<\/title>/)[1]),site.name);
assert.ok(plain.startsWith('# ' + site.name + '\n\n> ' + site.description));
assert.ok(html.includes('<meta name="description" content="' + site.description + '">'));
assert.equal(collection.description, site.description);
assert.ok(html.includes('<link rel="canonical" href="https://2km.ee/">'));
assert.ok(html.includes('<meta name="robots" content="index, follow, max-image-preview:large">'));
assert.ok(html.includes('type="text/plain" title="Plain-text portfolio" href="/llms.txt"'));
for (const agent of ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User']) {
  assert.match(read('robots.txt'), new RegExp('User-agent: ' + agent + '\\s+Allow: /(?:\\s|$)', 'i'));
}
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'Unique HTML IDs');
for (const link of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(link[1]), 'Fragment: ' + link[1]);
function checkLocalAssets(markup) {
  for (const [, pathname] of markup.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
    const publicFile = publicFileForPath(pathname);
    assert.ok(publicFile && existsSync(resolve(root, publicFile)), 'Public asset: ' + pathname);
  }
}
checkLocalAssets(html);
const projectNames = new Map(entries.map((entry, index) => [entry[2], projects[index].item.name]));
const trailPanels = [...html.matchAll(/<section class="project-trail" id="(trail-[a-z-]+)" data-project-trail[^>]*>([\s\S]*?)<\/section>/g)];
assert.equal(trailPanels.length, 3, 'Three problem trails are readable in HTML');
assert.ok(trailPanels.some(([, id]) => id === 'trail-find-knowledge'), 'The knowledge trail has a permanent fragment');
for (const [, id, panel] of trailPanels) {
  const title = text(panel.match(/<h3[^>]*>([^<]+)<\/h3>/)[1]);
  const url = `https://2km.ee/#${id}`;
  const members = [...panel.matchAll(/<a href="#([^"]+)">/g)].map(link => link[1]);
  assert.ok(html.includes(`href="#${id}" data-trail-choice`), 'Trail picker link: ' + title);
  assert.ok(panel.includes(`data-citation-source href="${url}"`), 'Public trail URL: ' + title);
  assert.ok(members.length >= 2 && members.length === new Set(members).size, 'A trail has distinct projects: ' + title);
  for (const member of members) assert.ok(projectNames.has(member), 'Trail stop is a public project: ' + member);
  assert.ok(llms.includes(`${title} — ${url} — ${members.map(member => projectNames.get(member)).join(', ')}.`), 'Plain-text trail and order: ' + title);
}
const replayPath = 'migration-replay.html';
const replayRoute = '/migration-replay';
const replayUrl = `https://2km.ee${replayRoute}`;
const migrationUrl = 'https://2km.ee/#hyperspace-migration';
assert.ok(existsSync(resolve(root, replayPath)), 'The public migration replay exists');
const replay = read(replayPath);
assert.ok(html.includes(`href="${replayRoute}"`) && llms.includes(replayUrl), 'The replay is discoverable from the homepage and plain-text portfolio');
assert.ok(read('sitemap.xml').includes(`<loc>${replayUrl}</loc>`), 'The replay is listed in the sitemap');
assert.ok(replay.includes(`<link rel="canonical" href="${replayUrl}">`), 'Replay canonical URL');
assert.ok(replay.includes(`href="${migrationUrl}"`) && /fictional/i.test(replay), 'The fictional replay links to the real migration case');
const replayMetadata = JSON.parse(replay.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(replayMetadata['@id'], replayUrl, 'Replay metadata uses the canonical URL');
assert.equal(replayMetadata.citation, migrationUrl, 'Replay metadata cites the real case');
const migration = projects.find(({ item }) => item.url === migrationUrl)?.item;
const rehearsal = migration?.description.match(/A [\d,]+-record test-company rehearsal completed, including recovery after a lost API response\./)?.[0];
const citation = text(replay.match(/<p data-citation-text>([^<]+)<\/p>/)[1]);
const reviewDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(migration.dateModified));
assert.ok(rehearsal && citation.includes(rehearsal) && citation.includes(reviewDate), 'The public citation matches the portfolio evidence and review date');
const replaySteps = [...replay.matchAll(/<section id="([^"]+)" class="replay-step"/g)].map(match => match[1]);
assert.deepEqual(replaySteps, ['start', 'timeout', 'check-log', 'send-again'], 'All replay paths exist as native HTML');
const replayIds = [...replay.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(replayIds).size, replayIds.length, 'Unique replay IDs');
for (const link of replay.matchAll(/href="#([^"]+)"/g)) assert.ok(replayIds.includes(link[1]), 'Replay fragment: ' + link[1]);
checkLocalAssets(replay);
const metrics = graph.filter(x => x['@type'] === 'Dataset').flatMap(x => x.variableMeasured);
assert.equal(metrics.length, 4, 'Four declared measurements across two dated snapshots');
for (const metric of metrics) {
  const match = html.match(new RegExp(`data-metric="${metric.propertyID}" data-value="([^"]+)">([\\s\\S]*?)</strong>`));
  assert.ok(match, 'Visible metric: ' + metric.propertyID);
  assert.equal(Number(match[1]), metric.value);
  assert.equal(Number(text(match[2]).replace(/[^\d.]/g, '')), metric.value);
  assert.ok(llms.includes(metric.value.toLocaleString('en-US')), 'Plain-text metric: ' + metric.propertyID);
}
const clickDisclosure = html.match(/<details class="metric-disclosure">([\s\S]+?)<\/details>/)?.[1];
assert.ok(clickDisclosure, 'Source engagement has a native evidence disclosure');
const clickCitationUrl = 'https://2km.ee/#source-click-rate';
assert.ok(clickDisclosure.includes('id="source-click-rate"') && clickDisclosure.includes(`href="${clickCitationUrl}"`) && llms.includes(clickCitationUrl), 'The visible and plain-text evidence link to the same citation');
assert.match(clickDisclosure, /<summary[^>]*>[\s\S]*?data-metric="source-click-rate"[\s\S]*?<\/summary>/, 'The percentage itself opens the disclosure');
const counts = clickDisclosure.match(/<strong>([\d,]+)<\/strong> out of <strong>([\d,]+)<\/strong>/);
assert.ok(counts, 'Source engagement shows the numerator and denominator');
const [clicks, turns] = counts.slice(1).map(count => Number(count.replaceAll(',', '')));
assert.equal(turns, metrics.find(metric => metric.propertyID === 'public-turns').value);
const roundedRate = Number((100 * clicks / turns).toFixed(1));
assert.equal(roundedRate, metrics.find(metric => metric.propertyID === 'source-click-rate').value);
assert.ok(clickDisclosure.includes(`(${roundedRate}%).`), 'The citation text includes the displayed percentage');
assert.ok(llms.includes(counts[1] + ' turns included a source click'), 'The source-click count matches the plain-text evidence');
const clickWindow = [...clickDisclosure.matchAll(/<time datetime="([^"]+)">/g)].map(match => match[1]);
assert.equal(clickWindow.join('/'), graph.find(item => item['@id'] === 'https://2km.ee/#chatbot-snapshot').temporalCoverage, 'The source-click citation uses the chatbot snapshot window');
const measurementDates = clickWindow.map(stamp => stamp.slice(0, 10));
for (const [metric, label] of [['public-turns', 'Chatbot usage'], ['source-click-rate', 'Source clicks']]) {
  const card = [...html.matchAll(/<article class="evidence-card">([\s\S]*?)<\/article>/g)]
    .find(([, body]) => body.includes(`data-metric="${metric}"`))?.[1];
  const dateLine = card?.match(/<p class="evidence-date">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(dateLine?.startsWith(label + ' measured from '), 'Measurement period labelled on ' + metric);
  assert.deepEqual([...dateLine.matchAll(/<time datetime="([^"]+)">/g)].map(match => match[1]), measurementDates);
}
const stories = [...html.matchAll(/<article class="case" data-work="(\d+)" data-illustration="([^"]+)" data-caption="([^"]+)"/g)];
assert.equal(stories.length, 8);
assert.deepEqual(stories.map(s => s[2]), ['connector', 'migration', 'support', 'chatbot', 'knowledge', 'development', 'testing', 'language']);
assert.deepEqual(stories.map(s => Number(s[1])), [0, 1, 2, 3, 4, 5, 6, 7]);
for (const term of ['19 types of', '32 archived jobs']) {
  assert.ok(html.includes('<strong>' + term) && migration.description.includes(term), 'Migration evidence agrees with the project record');
}
assert.ok(html.includes('Explore all ' + projects.length + ' projects.') && llms.includes('[' + projects.length + ' projects]'));
assert.ok(read('docs/og-card.html').includes(html.match(/<svg class="machine"[\s\S]*?<\/svg>/)[0]), 'Social card uses the same harbour');
const reviewed = collection.dateModified;
const homepageModified = read('sitemap.xml').match(/<loc>https:\/\/2km\.ee\/<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
assert.ok(homepageModified && homepageModified >= reviewed, 'Homepage sitemap date covers the portfolio content review');
assert.ok(llms.includes('Content reviewed: ' + reviewed));
for (const script of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
  assert.ok(script[1].includes('application/ld+json') || (/src="\/[^\"]+"/.test(script[1]) && !script[2].trim()), 'CSP-compatible script');
}
const ignored = read('.assetsignore');
assert.equal(ignored.replace(/\r\n/g, '\n'), assetIgnore(), 'Deployment is limited to the reviewed public asset manifest');
assert.ok(!/excellent\.(ee|lv|lt|fi|no|se)|halocron\.excellent|testman\.|\/opt\//i.test(html + replay + llms + read('docs/og-card.html')), 'Public copy has no private entity or host references');
for (const path of ['index.html', replayPath, 'llms.txt', 'experience.js', 'docs/og-card.html', 'docs/evidence.md']) {
  assert.ok(!/source[\s-]*code|ERP\s+(?:source|code)|source\s+retrieval|source[\s-]+review/i.test(read(path)), 'Restricted implementation reference in ' + path);
}
console.log(`PASS: ${entries.length} project records, service consistency, category counts, descriptions/statuses, fragments/assets, four dated measurements, story mappings, metadata dates, CSP and packaging`);
