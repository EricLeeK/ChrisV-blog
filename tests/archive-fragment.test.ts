import assert from 'node:assert/strict';
import test from 'node:test';
import { isArchiveFragmentName, resolveArchiveFragment } from '../src/lib/archive-fragment.ts';

test('loads a same-directory HTML fragment and keeps the Markdown fallback', () => {
  const files = { '/src/content/blogArchive/文章.html': '<h2 id="section">章节</h2>' };
  assert.equal(resolveArchiveFragment(files, '文章.html'), files['/src/content/blogArchive/文章.html']);
  assert.equal(resolveArchiveFragment(files), undefined);
});

test('rejects nested, non-HTML, missing and blank fragments', () => {
  const files = { '/src/content/blogArchive/empty.html': ' ' };
  for (const name of ['../body.html', 'nested/body.html', 'nested\\body.html', 'body.md', '']) {
    assert.equal(isArchiveFragmentName(name), false);
    assert.throws(() => resolveArchiveFragment(files, name), /未找到转存正文/);
  }
  for (const name of ['missing.html', 'empty.html']) {
    assert.equal(isArchiveFragmentName(name), true);
    assert.throws(() => resolveArchiveFragment(files, name), /未找到转存正文/);
  }
});
