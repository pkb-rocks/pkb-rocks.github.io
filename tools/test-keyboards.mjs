import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { axes, extras, features, profiles, rank, status } from '../keyboards/atlas.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const apps = JSON.parse(read('keyboards/keyboards.json'));
const core = axes.map(([ids]) => ids).join('');

test('snapshot has unique apps, source links and bilingual descriptions', () => {
  assert.equal(apps.length, 68);
  assert.equal(new Set(apps.map(a => a.id)).size, apps.length);
  assert.equal(new Set(apps.map(a => a.name)).size, apps.length);
  assert.equal(apps.filter(a => a.kind === 'F-Droid').length, 58);
  for (const app of apps) {
    for (const key of ['name','note','en','ver','lic']) assert.ok(app[key].trim(), app.name);
    assert.ok(Object.keys(app.links).length, app.name);
    for (const link of Object.values(app.links)) assert.equal(new URL(link).protocol, 'https:');
    assert.ok(['voice','special','script','general'].includes(app.type));
    const states = app.y + app.n + app.extra;
    assert.equal(new Set(states).size, states.length, app.name);
    for (const key of app.y + app.n) assert.ok(core.includes(key), app.name);
    for (const key of app.extra) assert.ok(extras.includes(key), app.name);
    if (app.kind === 'F-Droid') {
      assert.ok(app.links['F-Droid']);
      assert.equal(status(app,'o'), 'yes');
      assert.notEqual(status(app,'n'), 'unknown');
    }
  }
});

test('scores use only the six axes and preserve unknown evidence', () => {
  assert.equal(core.length,18);
  assert.equal(extras.length,6);
  assert.deepEqual(new Set(Object.keys(features)),new Set(core + extras));
  const blank = {name:'Alpha', y:'', n:'', extra:extras};
  const negative = {...blank, name:'Beta', n:core};
  const full = {...blank, name:'Omega', y:core};
  const result = rank([negative, blank, full]);
  assert.deepEqual(result.map(a => [a.rank,a.score,a.unknown]),[[1,100,0],[2,0,18],[2,0,0]]);
  assert.equal(status(blank,'k'),'unknown');
  assert.equal(status(negative,'k'),'no');
  assert.equal(status(full,'k'),'yes');
  assert.equal(status(blank,'d'),'yes');
  assert.deepEqual(rank(apps, [0,0,0,0,0,0]),rank(apps));
});

test('different weights, ties and filters cannot silently change the denominator', () => {
  const hardware = rank(apps, [0,0,0,0,0,10]);
  assert.equal(hardware.find(a => a.name === 'Plektra').score,100);
  assert.equal(hardware.find(a => a.name === 'Gboard').score,67);
  for (const weights of profiles) {
    const list = rank(apps,weights);
    for (const app of list) {
      assert.equal(app.rank, 1 + list.filter(a => a.score > app.score).length);
      assert.ok(app.score >= 0 && app.score <= 100);
    }
  }
});

test('the comparison is linked from the product hero and footer', () => {
  const [main, footer] = read('index.html').split('<footer>');
  assert.ok(main.split('id="features"')[0].includes('href="/keyboards/"'));
  assert.ok(footer.includes('href="/keyboards/"'));
});
