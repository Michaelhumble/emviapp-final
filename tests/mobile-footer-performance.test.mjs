import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('mobile footer uses native disclosures, with desktop expanded and important links immediately visible',()=>{
  const s=read('src/components/layout/Footer.tsx');
  assert.match(s,/matchMedia\('\(min-width: 1024px\)'\)/);
  assert.match(s,/<details open=\{desktop \|\| undefined\}/);
  assert.match(s,/<summary className="flex min-h-\[48px\]/);
  assert.match(s,/grid-cols-1 lg:grid-cols-4/);
  assert.match(s,/<FooterDisclosure title=\{vi \? 'Thành phố & Nghề phổ biến'/);
  assert.match(s,/<Link to="\/privacy"/);
  assert.match(s,/<Link to="\/terms"/);
  assert.match(s,/<Link to="\/salon-worth"/);
  assert.match(read('src/index.css'),/footer-obsidian \{ padding-bottom: 0; \}/);
});
test('all 52 used gallery, hero and example photos are compact valid WebP files',()=>{
  const paths=new Set(['src/utils/beautyExchangeImages.ts','src/components/home/hero/heroData.ts','src/components/marketplace/JobCover.tsx'].flatMap(path=>[...read(path).matchAll(/["'](\/lovable-uploads\/[^"']+\.webp)["']/g)].map(m=>m[1])));
  assert.equal(paths.size,52);
  let total=0;
  for(const path of paths){
    const url=new URL('../public'+path,import.meta.url);
    const data=readFileSync(url);
    assert.equal(data.toString('ascii',0,4),'RIFF',path);
    assert.equal(data.toString('ascii',8,12),'WEBP',path);
    const size=statSync(url).size;
    assert.ok(size<350000,path+' '+size);
    total+=size;
  }
  assert.ok(total<8000000,'total: '+total);
  for(const path of ['src/components/home/hero/PrimaryJourneys.tsx','src/components/jobs/JobsHero.tsx']) assert.doesNotMatch(read(path),/\/lovable-uploads\/[^"']+\.png/);
});
test('hero pauses speculative rotation when not visible, reduced-motion, or data-saving',()=>{
  const s=read('src/components/home/Hero.tsx');
  for(const token of ['IntersectionObserver','document.hidden','prefers-reduced-motion','saveData','!canRotate','canRotate &&']) assert.ok(s.includes(token));
  assert.doesNotMatch(s,/new Image\(\)/);
  assert.match(s,/handleDotClick/);
});
