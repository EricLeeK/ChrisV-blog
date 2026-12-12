import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../data/site';
import { renderFeedContent } from '../lib/feed';

export const GET: APIRoute = async ({ site: siteUrl }) => {
  if (!siteUrl) throw new Error('Configure the Astro site URL to build RSS.');

  const posts = (await getCollection('articles')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );

  return rss({
    title: `${site.title} · 文章`,
    description: site.subtitle,
    site: siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `/articles/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
      content: renderFeedContent(post.body ?? '', siteUrl.origin, post.data.cover),
    })),
    customData: '<language>zh-CN</language>',
  });
};
