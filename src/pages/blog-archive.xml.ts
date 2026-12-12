import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../data/site';
import { renderFeedContent } from '../lib/feed';

export const GET: APIRoute = async ({ site: siteUrl }) => {
  if (!siteUrl) throw new Error('Configure the Astro site URL to build RSS.');

  const posts = (await getCollection('blogArchive')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return rss({
    title: `${site.title} · 优秀博客转存`,
    description: '翻译与转存的优秀博客文章',
    site: siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: `${post.data.description}（转译自 ${post.data.sourceAuthor} · ${post.data.sourceSite}）`,
      pubDate: post.data.date,
      link: `/blog-archive/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
      content: renderFeedContent(post.body ?? '', siteUrl.origin, post.data.cover),
    })),
    customData: '<language>zh-CN</language>',
  });
};
