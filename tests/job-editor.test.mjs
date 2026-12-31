import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const editor = readFileSync(new URL('../src/pages/jobs/EditJobPage.tsx', import.meta.url), 'utf8');

test('private editor keeps listings, form fields and server errors out of console output', () => {
  assert.doesNotMatch(editor, /\bconsole\b|\bdebugger\b/);
  assert.doesNotMatch(editor, /\.select\(['"]\*['"]\)/);
});

test('editor scopes the update to its owner and checks the returned ID before success', () => {
  const save = editor.slice(editor.indexOf('const handleJobUpdate'), editor.indexOf('toast.success'));
  assert.match(save, /\.update\([\s\S]*\.eq\('id', jobId\)\s*\.eq\('user_id', user.id\)\s*\.select\('id'\)\s*\.single\(\)/);
  assert.match(save, /if \(updateError \|\| saved\?\.id !== jobId\) \{[^}]*return;/);
});
