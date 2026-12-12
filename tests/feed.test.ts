import assert from 'node:assert/strict';
import test from 'node:test';
import { renderFeedContent } from '../src/lib/feed.ts';

const origin = 'https://example.test';

test('rewrites Markdown and actual raw HTML URLs while retaining attribute syntax', () => {
  const input = [
    '[文章](/article?a=1&b=2) ![封面](/cover.webp)',
    '<IMG SRC = /a.webp data-src="/placeholder.webp"><a HREF = \'/detail\'>详情</a>',
    '<a href="//static.invalid/remote">外站</a><a href="child">相邻</a><a href="#note">锚点</a>',
  ].join('\n\n');
  const html = renderFeedContent(input, origin + '/');

  assert.match(html, /href="https:\/\/example\.test\/article\?a=1&amp;b=2"/);
  assert.match(html, /src="https:\/\/example\.test\/cover\.webp"/);
  assert.ok(html.includes('<IMG SRC = https://example.test/a.webp data-src="/placeholder.webp">'));
  assert.ok(html.includes("<a HREF = 'https://example.test/detail'>详情</a>"));
  for (const url of ['//static.invalid/remote', 'child', '#note']) {
    assert.ok(html.includes('href="' + url + '"'));
  }
});

test('preserves raw text, comments and quoted markup around reachable links', () => {
  const unchanged = [
    '<!-- <img src="/comment.webp"> -->',
    '<style>x { content: \'<a href="/style">\'; }</style>',
    '<textarea><img src="/textarea.webp"></textarea>',
  ];
  const script = '<script src="/script.js">const data = \'<img src="/text.webp">\';</script>';
  const anchor = '<a title=\'a > <img src="/fake.webp">\' href="/real">正文</a>';
  const input = [...unchanged, script, anchor].join('\n\n');
  const html = renderFeedContent(input, origin);

  for (const fragment of unchanged) assert.ok(html.includes(fragment));
  assert.ok(html.includes(script.replace('src="/script.js"', 'src="https://example.test/script.js"')));
  assert.ok(html.includes(anchor.replace('href="/real"', 'href="https://example.test/real"')));
});

test('emits one leading cover with a resolved and escaped source and empty alt', () => {
  const covers = [
    ['/cover.webp?a=1&b=2', 'https://example.test/cover.webp?a=1&amp;b=2'],
    ['https://images.invalid/cover.webp', 'https://images.invalid/cover.webp'],
    ['//images.invalid/cover.webp', '//images.invalid/cover.webp'],
    ['images/cover.webp', 'images/cover.webp'],
  ];
  for (const [cover, resolved] of covers) {
    assert.equal(renderFeedContent('正文', origin + '/', cover), '<p><img src="' + resolved + '" alt="" /></p>\n<p>正文</p>\n');
  }
  assert.equal(renderFeedContent('正文', origin), '<p>正文</p>\n');
});
