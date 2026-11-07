import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Quality Gate: Strict zero em-dashes in user-facing files', () => {
  const files = ['index.html', 'README.md', 'DESIGN.md', 'data/cafes.json'];
  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const content = fs.readFileSync(file, 'utf-8');
    const matches = content.match(/[\u2014—]|&mdash;/g);
    assert.equal(
      matches,
      null,
      `Found ${matches?.length} forbidden em-dashes in ${file}. Use commas, colons, or parentheses.`
    );
  }
});

test('Quality Gate: No robotic AI meta phrases in UI strings', () => {
  const content = fs.readFileSync('index.html', 'utf-8') + fs.readFileSync('js/data.js', 'utf-8');
  const forbidden = [
    'recorded on openstreetmap',
    'as an ai',
    'amounts are editable in localstorage',
    'the full-quality 1080p'
  ];
  for (const phrase of forbidden) {
    assert.equal(
      content.toLowerCase().includes(phrase),
      false,
      `Found forbidden AI meta phrase: "${phrase}"`
    );
  }
});

test('Quality Gate: CSS defines minimum 44px touch targets', () => {
  const css = fs.readFileSync('css/style.css', 'utf-8');
  assert.equal(
    css.includes('min-height: 44px') || css.includes('min-height: var(--touch-target)'),
    true,
    'CSS must enforce >= 44px touch targets for mobile accessibility.'
  );
});
