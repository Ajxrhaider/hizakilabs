import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('3D modeling is presented as a future venture on the homepage and future page', async () => {
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const futureCard = home.match(/<h3[^>]*>Future Ventures<\/h3>([\s\S]*?)<\/article>/);
  assert.ok(futureCard);
  assert.match(futureCard[1], /3D Modeling/);
  assert.match(futureCard[1], /we plan to explore/);
  for (const file of ['../wait.html', '../wait/index.html']) {
    const page = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.match(page, /Future Ventures/);
    assert.match(page, /3D modeling/);
    assert.match(page, /href="\/#portfolio"/);
  }
  const config = JSON.parse(await readFile(new URL('../config.json', import.meta.url), 'utf8'));
  assert.ok(config.services.find(service => service.id === 'future-ventures').items.includes('3D Modeling'));
});
