import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('drawer uses accessible modal semantics and no destructive body style writes', () => {
  const drawer=read('src/components/layout/UniversalMobileMenu.tsx');
  assert.match(drawer,/Dialog\.Root open=\{isOpen\} onOpenChange=\{setIsOpen\}/);
  assert.match(drawer,/<Dialog\.Portal>/);
  assert.match(drawer,/<Dialog\.Title/);
  assert.match(drawer,/<Dialog\.Close asChild>/);
  assert.match(drawer,/\[location\.key\]/);
  assert.match(drawer,/min-width: 1024px/);
  assert.doesNotMatch(drawer,/document\.body\.style|onTouchEnd|window\.scrollTo/);
  assert.match(drawer,/to="\/signin"/);
  assert.match(drawer,/to="\/auth\/signup"/);
  assert.match(drawer,/PRIMARY_JOURNEYS\.map/);
});
test('nonsticky mobile header and dock have coordinated safe-area padding and breakpoint', () => {
  const nav=read('src/components/layout/Navbar.tsx');
  const layout=read('src/components/layout/Layout.tsx');
  const dock=read('src/components/layout/UnifiedMobileNavigation.tsx');
  const css=read('src/index.css');
  assert.match(nav,/scrollOnMobile \? "relative lg:fixed" : "fixed"/);
  assert.match(layout,/<Navbar scrollOnMobile/);
  assert.match(layout,/lg:pt-16/);
  assert.match(layout,/emvi-mobile-dock-layout/);
  assert.match(dock,/lg:hidden/);
  assert.match(css,/@media \(max-width: 1023px\)/);
  assert.match(css,/padding-bottom: calc\(76px \+ env\(safe-area-inset-bottom/);
  assert.match(css,/grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/);
  assert.match(dock,/isSignedIn \? '\/dashboard' : '\/signin'/);
});
test('mobile Sunshine action directly opens the live chat UI and listens only while mounted', () => {
  const dock=read('src/components/layout/UnifiedMobileNavigation.tsx');
  const page=read('src/pages/LazyIndex.tsx');
  const chat=read('src/components/chat/SmartChatSystem.tsx');
  const event=read('src/lib/sunshine/open.ts');
  assert.match(dock,/onClick=\{openSunshine\}/);
  assert.match(page,/onClick=\{openSunshine\}/);
  assert.match(event,/dispatchEvent\(new Event\(OPEN_SUNSHINE_EVENT\)\)/);
  assert.match(chat,/addEventListener\(OPEN_SUNSHINE_EVENT, open\)/);
  assert.match(chat,/removeEventListener\(OPEN_SUNSHINE_EVENT, open\)/);
  assert.match(chat,/visualViewport/);
  assert.match(chat,/removeEventListener\('resize', update\)/);
  assert.doesNotMatch(dock,/querySelector/);
  assert.doesNotMatch(read('src/components/chat/MobileChatInput.tsx'),/scrollIntoView/);
});
test('job cards are fluid and their existing detail and apply actions remain present', () => {
  const card=read('src/components/jobs/JobCard.tsx');
  assert.doesNotMatch(card,/aspectRatio:/);
  assert.match(card,/emvi-job-card flex h-full min-w-0 flex-col/);
  assert.match(card,/grid-cols-2/);
  assert.match(card,/min-h-12 w-full/);
  assert.match(card,/navigate\(detailPath,/);
  assert.match(card,/navigate\(detailPath \+ "\?apply=1"/);
  assert.match(card,/disabled=\{isExpired\}/);
});
test('logo loads one image with a local fallback and no duplicate preflight requests', () => {
  const logo=read('src/components/ui/Logo.tsx');
  assert.match(logo,/src=\{source\}/);
  assert.match(logo,/emvi-logo-master\.png/);
  assert.doesNotMatch(logo,/fetch\(|XMLHttpRequest|console\./);
});
test('hero keeps the existing photos but only mounts the active and adjacent slides', () => {
  const hero=read('src/components/home/Hero.tsx');
  assert.match(hero,/\.filter\(\(\{ index \}\) => index === currentImageIndex/);
  assert.match(hero,/index === \(currentImageIndex \+ 1\) % allImages.length/);
  assert.match(hero,/<PrimaryJourneys language=\{language\}/);
});
