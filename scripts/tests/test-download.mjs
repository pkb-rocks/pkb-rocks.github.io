import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const body = readFileSync(new URL('../../plektra/assets/download.js', import.meta.url), 'utf8').replace(/^import .*;$/m, '');
const run = new (Object.getPrototypeOf(async function(){}).constructor)('document', 'location', 'URLSearchParams', 'CHANNELS', 'findAsset', 'findChecksums', 'latestRelease', body);
async function resolve(query, release, {channel='nightly', fail=false}={}) {
  const elements = Object.fromEntries(['status','fallback','notes'].map(key=>[key,{hidden:true}]));
  const document = {documentElement:{dataset:{channel}}, querySelector:selector=>elements[selector.match(/data-(\w+)/)[1]]};
  const location = {search:query, replace(url){this.target=url;}};
  const channels = {stable:{name:'Plektra',fallbackUrl:'https://github.com/example/releases/latest'},nightly:{name:'Nightly',fallbackUrl:'https://github.com/example/releases'}};
  await run(document,location,URLSearchParams,channels,(r,variant)=>r.apks[variant],r=>r.checksums,async()=>{if(fail)throw Error('API error');return release;});
  return {elements,location};
}
const release={html_url:'https://github.com/example/releases/tag/v26.10',apks:{
  full:{name:'Plektra-26.10-full.apk',browser_download_url:'https://github.com/example/download/Plektra-26.10-full.apk'},
  'no-accessibility':{name:'Plektra-26.10-no-accessibility.apk',browser_download_url:'https://github.com/example/download/Plektra-26.10-no-accessibility.apk'}
},checksums:{browser_download_url:'https://github.com/example/download/SHA256SUMS'}};
let result=await resolve('',release);
assert.equal(result.location.target,release.apks.full.browser_download_url);
assert.equal(result.elements.fallback.textContent,'Download Plektra-26.10-full.apk');
assert.match(result.elements.status.textContent,/Download starting/);
assert.equal(result.elements.notes.href,release.html_url);
result=await resolve('',release,{channel:'stable'});
assert.equal(result.location.target,release.apks['no-accessibility'].browser_download_url);
assert.equal(result.elements.fallback.textContent,'Download Plektra-26.10-no-accessibility.apk');
result=await resolve('?variant=full',release,{channel:'stable'});
assert.equal(result.location.target,release.apks.full.browser_download_url);
result=await resolve('?variant=no-accessibility',release);
assert.equal(result.location.target,release.apks['no-accessibility'].browser_download_url);
result=await resolve('?to=notes',release);assert.equal(result.location.target,release.html_url);
result=await resolve('?to=checksums',release,{channel:'stable'});assert.equal(result.location.target,release.checksums.browser_download_url);
const fullOnly={...release,apks:{full:release.apks.full}};
result=await resolve('',fullOnly,{channel:'stable'});assert.equal(result.location.target,release.html_url);
result=await resolve('',null);assert.equal(result.elements.fallback.href,'/#download');assert.equal(result.location.target,undefined);
result=await resolve('',null,{fail:true});assert.match(result.elements.fallback.textContent,/releases/);
console.log('Stable reduced default, explicit Full, Nightly compatibility and fallbacks: OK');

// Exercise the actual channel resolver against two successive release snapshots.
// Stable can be older than a full page of Nightlies.
const source = readFileSync(new URL('../../plektra/assets/releases.js', import.meta.url), 'utf8');
for (const version of ['27.02', '27.03.1']) {
  const calls = [];
  const nightly = {tag_name:'nightly/v27.03-nightly.05.134215Z', prerelease:true};
  const stable = {tag_name:'v' + version, prerelease:false};
  const fakeFetch = async url => {
    const page = Number(new URL(url).searchParams.get('page') ?? 1);
    calls.push(page);
    const entries = page === 1 ? Array(50).fill(nightly) : [{...stable, draft:true}, stable];
    return {ok:true, json:async () => entries};
  };
  const lookup = new Function('fetch', source.replace(/^export /gm, '') +
    '\nreturn {latestRelease, versionOf};')(fakeFetch);
  const [a,b] = await Promise.all([lookup.latestRelease('stable'), lookup.latestRelease('nightly')]);
  assert.equal(a, stable);
  assert.equal(b, nightly);
  assert.equal(lookup.versionOf(a), version);
  assert.equal(lookup.versionOf(b), '27.03-nightly.05.134215Z');
  assert.deepEqual(calls, [1,2]);
}

for (const channel of ['stable','nightly']) {
  const fallback = channel === 'stable' ? 'releases/latest' : 'releases';
  const page = readFileSync(new URL('../../plektra/download/' + channel + '/index.html', import.meta.url), 'utf8');
  assert.ok(page.includes('href="https://github.com/pkb-rocks/plektra/' + fallback + '"'));
  assert.doesNotMatch(page, /\b\d{2}\.\d{2}\b/);
  const failed = await resolve('', null, {channel,fail:true});
  assert.equal(failed.location.target, 'https://github.com/example/' + fallback);
}

const homepage = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const hero = homepage.match(/<div class="actions">([\s\S]*?)<\/div>/)[1];
const downloads = homepage.match(/<section id="download"[^>]*>([\s\S]*?)<\/section>/)[1];
for (const area of [hero, downloads]) {
  const text = area.replace(/<[^>]*>/g, ' ');
  assert.doesNotMatch(text, /\b\d{2}\.\d{2}\b|\b20\d\d\b|\b\d{2}:\d{2} UTC/);
  for (const channel of ['stable', 'nightly']) {
    assert.ok(area.includes('href="/plektra/download/' + channel + '/"'));
  }
  assert.doesNotMatch(area, /data-when-available|data-when-missing/);
}
