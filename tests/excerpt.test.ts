import assert from 'node:assert/strict';
import test from 'node:test';
import { stripMarkdown } from '../src/lib/utils.ts';

test('keeps the fallback length and trims without splitting graphemes', () => {
  assert.equal(stripMarkdown(undefined), '');
  assert.equal(stripMarkdown('  '), '');
  assert.equal(stripMarkdown('文'.repeat(82)), '文'.repeat(80));
  assert.equal(stripMarkdown('abc', -2), '');
  assert.equal(stripMarkdown('abc', 0), '');
  assert.equal(stripMarkdown('甲👩🏽‍💻乙', 2), '甲👩🏽‍💻');
  assert.equal(stripMarkdown('e\u0301🇨🇳好', 2), 'e\u0301🇨🇳');
  assert.equal(stripMarkdown('中 文', 2), '中');
});

test('extracts readable inline content and separates blocks', () => {
  const body = [
    '# 标题',
    '> 这是 **手记**\n> 第二行',
    '1. [文字][ref]\n2. ![图](a(b).jpg) [**加粗**与`代码`](https://example.org/a(b))',
    '[ref]: /here',
  ].join('\n\n');
  assert.equal(stripMarkdown(body), '标题 这是 手记 第二行 文字 加粗与代码');
  assert.equal(stripMarkdown('-42 foo_bar_baz #标签 3 < 5'), '-42 foo_bar_baz #标签 3 < 5');
  assert.equal(stripMarkdown('`a_b*` 与 \\*星号\\*'), 'a_b* 与 *星号*');
});

test('omits code blocks, HTML syntax and comments but keeps readable text', () => {
  assert.equal(stripMarkdown('前\n\n~~~ts\n代码\n~~~\n\n    省略\n\n后'), '前 后');
  assert.equal(stripMarkdown('留下\n\n```js\n未闭合'), '留下');
  assert.equal(stripMarkdown('甲<span data-x=">">乙</span><!-- 注 -->丙 &amp; &#x41;'), '甲乙丙 & A');
  assert.equal(stripMarkdown('<div>正文<br>换行</div>'), '正文 换行');
});

test('handles long notes and repeated image links without URL fragments', () => {
  assert.equal(stripMarkdown('![x](a(b).png) '.repeat(1800) + '正文', 10), '正文');
  assert.equal(stripMarkdown('文'.repeat(150000), 28), '文'.repeat(28));
  assert.equal(stripMarkdown('> 测试\n'.repeat(2000), 5), '测试 测试');
});
