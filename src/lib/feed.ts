import markdownIt from 'markdown-it';

const parser = new markdownIt({ html: true });
const rawTextElements = new Set([
  'script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes',
]);

function resolveRootUrl(value: string, origin: string): string {
  return value.startsWith('/') && !value.startsWith('//') ? origin + value : value;
}

function rewriteAttributes(attributes: string, origin: string): string {
  // Consume entire attribute values so markup-like text inside other attributes
  // cannot be mistaken for a URL attribute.
  const attribute = /([\t\n\f\r ]+)([^\t\n\f\r "'<>/=]+)(?:([\t\n\f\r ]*=[\t\n\f\r ]*)("[^"]*"|'[^']*'|[^\t\n\f\r >]+))?/g;
  return attributes.replace(attribute, (token, space: string, name: string, equals?: string, assigned?: string) => {
    if (equals === undefined || assigned === undefined || !/^(href|src)$/i.test(name)) return token;

    const quoted = assigned.startsWith('"') || assigned.startsWith("'");
    const value = quoted ? assigned.slice(1, -1) : assigned;
    const url = resolveRootUrl(value, origin);
    const replacement = quoted ? assigned[0] + url + assigned.slice(-1) : url;
    return space + name + equals + replacement;
  });
}

function rewriteHtmlUrls(html: string, origin: string): string {
  // Groups 1–3 represent a normal tag. Comments and declarations pass through.
  const markup = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<[!?][^>]*(?:>|$)|<(\/?)([a-z][^\t\n\f\r "'<>/=]*)([^<>"']*(?:(?:"[^"]*"|'[^']*')[^<>"']*)*)>/gi;
  const output: string[] = [];
  let copied = 0;
  for (let match = markup.exec(html); match; match = markup.exec(html)) {
    const [token, closing, name, attributes] = match;
    const tag = name?.toLowerCase();
    output.push(html.slice(copied, match.index));
    output.push(tag && !closing ? '<' + name + rewriteAttributes(attributes, origin) + '>' : token);
    copied = markup.lastIndex;

    if (tag === 'plaintext' && !closing) break;
    if (!tag || closing || !rawTextElements.has(tag)) continue;

    const close = new RegExp('</' + tag + '(?=[\\t\\n\\f\\r />])', 'gi');
    close.lastIndex = copied;
    markup.lastIndex = close.exec(html)?.index ?? html.length;
  }

  output.push(html.slice(copied));
  return output.join('');
}

/** Render site-root URLs and a leading cover for both full-content RSS feeds. */
export function renderFeedContent(markdown: string, origin: string, cover?: string): string {
  const siteOrigin = origin.replace(/\/+$/, '');
  const coverHtml = cover
    ? '<p><img src="' + parser.utils.escapeHtml(resolveRootUrl(cover, siteOrigin)) + '" alt="" /></p>\n'
    : '';
  return coverHtml + rewriteHtmlUrls(parser.render(markdown), siteOrigin);
}
