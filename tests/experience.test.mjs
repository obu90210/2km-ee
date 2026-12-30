import assert from 'node:assert/strict';
import fs from 'node:fs';
import {clamp, progress, constellation} from '../experience-geometry.js';
assert.equal(clamp(-2),0);
assert.equal(clamp(2),1);
const positions=[0,850,1700,2550,3400,3550,4460];
assert.deepEqual(progress(positions,0),{index:0,percent:0});
assert.deepEqual(progress(positions,4460),{index:6,percent:100});
let previous=0;
for(let scroll=0; scroll<=4500; scroll++){
  const state=progress(positions,scroll);
  assert.ok(state.percent>=previous && state.percent<=100);
  assert.equal(state.index,positions.findLastIndex(top=>top<=scroll+1));
  assert.deepEqual(state,progress(positions,scroll));
  previous=state.percent;
}
const points=constellation(34);
assert.equal(points.length,34);
assert.deepEqual(points,constellation(34));
assert.ok(points.every(p=>p.x>.035 && p.x<.965 && p.y>.048 && p.y<.952));
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
assert.equal((html.match(/class="vista"/g)||[]).length,3);
assert.equal((html.match(/data-work=/g)||[]).length,5);
const nav=html.match(/<div id="sections">([\s\S]*?)<\/div>/)[1];
assert.deepEqual([...nav.matchAll(/href="#(\w+)"/g)].map(m=>m[1]),['a','story','connector','accounting','chatbot','projects','about']);
for(const id of ['prevProject','nextProject','counter','category','query','approve','compare','advance','stars','list']){
  assert.ok(html.includes('id="'+id+'"'),id);
}
assert.ok(html.includes('/photo-credits'));
for(const name of ['experience.js','experience-geometry.js','experience.css','photo-credits.html','assets/viru-bog.jpg','assets/kasmu-coast.jpg','assets/sunset.jpg','assets/Rubik.woff2','assets/Rubik-latin-ext.woff2','assets/Rubik-OFL.txt']) assert.ok(fs.existsSync(new URL('../'+name,import.meta.url)));
console.log('PASS: navigation, reversible scroll boundaries, bounded 34-point constellation, interactions and assets');
